import React, { useRef, useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { useMutation, useQuery } from "convex/react";
import { Upload, Video, Trash2, Eye, EyeOff } from "lucide-react-native";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import { Btn, Card, Chip, ErrorNote, Field, Loading, Pill, Row, T } from "@/components/ui";
import { Section, SmallBtn } from "@/components/admin";
import { VideoPlayer } from "@/components/VideoPlayer";
import { useTheme } from "@/components/ThemeProvider";
import { F, ICON } from "@/lib/theme";
import { errorMessage, ago } from "@/lib/util";

const CATEGORIES = [
  "Swedish Massage",
  "Deep Tissue",
  "Sports Recovery",
  "Aromatherapy",
  "Thai & Stretch",
  "Hot Stone",
  "Reflexology",
  "Prenatal",
  "Lymphatic Drainage",
  "Fundamentals & Safety",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export default function AdminSchool() {
  const { colors } = useTheme();
  const lessons = useQuery(api.lessons.listAdmin);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const claimVideoUpload = useMutation(api.storage.claimVideoUpload);
  const createLesson = useMutation(api.lessons.create);
  const togglePublish = useMutation(api.lessons.togglePublish);
  const removeLesson = useMutation(api.lessons.remove);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Beginner");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoStorageId, setVideoStorageId] = useState<Id<"_storage"> | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function onPickVideoFile(file: File) {
    setError(null);
    setNotice(null);
    if (file.size > 150 * 1024 * 1024) {
      setError("Video must be under 150 MB");
      return;
    }
    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "video/mp4" },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      await claimVideoUpload({ storageId });
      setVideoStorageId(storageId);
      setUploadedFileName(file.name);
      setNotice(`Uploaded "${file.name}" — ready to publish.`);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setUploading(false);
    }
  }

  async function onPublish() {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await createLesson({
        title,
        category,
        level,
        description,
        videoStorageId: videoStorageId ?? undefined,
        videoUrl: videoStorageId ? undefined : videoUrl.trim() || undefined,
        published: true,
      });
      setTitle("");
      setDescription("");
      setVideoUrl("");
      setVideoStorageId(null);
      setUploadedFileName(null);
      setNotice("Lesson published to Massage School!");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <T v="display">Massage School</T>
      <T v="label" style={{ marginTop: 6 }}>
        Upload training videos so users and therapists can learn different massage techniques.
      </T>

      <Section title="Upload new lesson">
        <Card style={{ gap: 14, maxWidth: 720 }}>
          <Field
            label="Lesson title"
            placeholder="e.g. Swedish Effleurage & Long Flowing Strokes"
            value={title}
            onChangeText={setTitle}
            maxLength={120}
          />

          <View style={{ gap: 6 }}>
            <T v="label">Massage type</T>
            <Row style={{ flexWrap: "wrap" }}>
              {CATEGORIES.map((c) => (
                <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
              ))}
            </Row>
          </View>

          <View style={{ gap: 6 }}>
            <T v="label">Skill level</T>
            <Row style={{ flexWrap: "wrap" }}>
              {LEVELS.map((l) => (
                <Chip key={l} label={l} active={level === l} onPress={() => setLevel(l)} />
              ))}
            </Row>
          </View>

          <Field
            label="What learners will master"
            placeholder="Describe hand placement, pressure, and key steps covered in this video…"
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={1000}
            style={{ minHeight: 96 }}
          />

          <View style={{ gap: 8 }}>
            <T v="label">Video file (MP4, MOV, WebM up to 150 MB)</T>
            {Platform.OS === "web" ? (
              <View style={{ gap: 10 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void onPickVideoFile(f);
                    e.target.value = "";
                  }}
                />
                <Pressable
                  onPress={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{
                    height: 60,
                    borderRadius: 20,
                    borderWidth: 1.5,
                    borderStyle: "dashed",
                    borderColor: videoStorageId ? colors.lime : colors.line,
                    backgroundColor: colors.soft,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    paddingHorizontal: 18,
                  }}
                >
                  {videoStorageId ? (
                    <Video size={20} strokeWidth={ICON.stroke} color={colors.lime} />
                  ) : (
                    <Upload size={20} strokeWidth={ICON.stroke} color={colors.ink} />
                  )}
                  <T style={{ fontFamily: F.medium }}>
                    {uploading
                      ? "Uploading video…"
                      : uploadedFileName
                        ? `Uploaded: ${uploadedFileName} (click to replace)`
                        : "Choose video file from computer"}
                  </T>
                </Pressable>
              </View>
            ) : null}

            <Field
              label="Or paste a video URL (YouTube, Vimeo, or direct MP4)"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              onChangeText={(t) => {
                setVideoUrl(t);
                if (t.trim()) {
                  setVideoStorageId(null);
                  setUploadedFileName(null);
                }
              }}
              autoCapitalize="none"
            />
          </View>

          <ErrorNote text={error} />
          {notice ? <T style={{ color: colors.success, fontFamily: F.medium }}>{notice}</T> : null}

          <Btn
            label="Publish lesson"
            tone="lime"
            arrow
            loading={busy}
            disabled={uploading || !title.trim() || !description.trim() || (!videoStorageId && !videoUrl.trim())}
            onPress={onPublish}
          />
        </Card>
      </Section>

      <Section title={`Published & draft lessons (${lessons?.length ?? 0})`}>
        {!lessons ? (
          <Loading />
        ) : lessons.length === 0 ? (
          <Card>
            <T v="label">No lessons uploaded yet. Add your first massage training video above.</T>
          </Card>
        ) : (
          <View style={{ gap: 16 }}>
            {lessons.map((l) => (
              <Card key={l._id} style={{ gap: 12 }}>
                <Row style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                  <Row gap={8} style={{ flexWrap: "wrap" }}>
                    <Pill label={l.category} tone="lime" />
                    <Pill label={l.level} />
                    <Pill label={l.published ? "Live" : "Hidden"} tone={l.published ? "dark" : "light"} />
                  </Row>
                  <T v="small">{ago(l._creationTime)} ago</T>
                </Row>

                <T v="h2">{l.title}</T>
                <T v="body" style={{ color: colors.muted }}>{l.description}</T>

                <VideoPlayer src={l.videoSrc} poster={l.thumbnailSrc} height={260} />

                <Row gap={10} style={{ flexWrap: "wrap" }}>
                  <SmallBtn
                    label={l.published ? "Hide from school" : "Publish to school"}
                    tone="light"
                    onPress={() => togglePublish({ id: l._id }).catch((e) => setError(errorMessage(e)))}
                  />
                  <SmallBtn
                    label="Delete lesson"
                    tone="danger"
                    onPress={() => removeLesson({ id: l._id }).catch((e) => setError(errorMessage(e)))}
                  />
                </Row>
              </Card>
            ))}
          </View>
        )}
      </Section>
    </>
  );
}
