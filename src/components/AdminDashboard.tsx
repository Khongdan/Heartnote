"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileSpreadsheet,
  Gift,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  Monitor,
  Plus,
  RefreshCw,
  Smartphone,
  Trash2,
  Upload,
  X,
  Pencil,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_COLORS_BY_OCCASION,
  DEFAULT_EFFECTS_BY_OCCASION,
  parseEffects,
  type CardEffects,
  type OccasionType,
} from "@/lib/effects";

interface CustomTemplateItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  htmlContent?: string;
  hasZipAssets: boolean;
  createdAt: string;
  _count?: { campaigns: number };
}

interface CampaignItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  occasion: OccasionType;
  customTemplateId: string | null;
  customTemplate: { id: string; name: string; slug: string } | null;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  bgImageUrl: string;
  musicUrl: string;
  effectsJson: string;
  expiresAt: string | null;
  shareToken: string | null;
  isActive: boolean;
  _count?: { cards: number };
}

interface CardItem {
  id: string;
  campaignId: string;
  campaign: { id: string; slug: string; title: string; occasion: string; expiresAt: string | null };
  slug: string;
  recipientName: string;
  initials: string;
  salutation: string;
  senderName: string;
  wish: string;
  note: string;
  photoUrl: string;
  musicUrl: string;
  hasPin: boolean;
  expiresAt: string | null;
  shareToken: string | null;
  isActive: boolean;
  viewCount: number;
  firstViewedAt: string | null;
  lastViewedAt: string | null;
}

type TabKey = "cards" | "campaigns" | "templates";

function renderPreviewHtml(html: string, templateId: string, hasZipAssets: boolean): string {
  const baseTag = hasZipAssets ? `<base href="/api/templates/${templateId}/assets/">` : "";
  const sample = {
    recipientName: "Nguyễn Văn An",
    senderName: "KhongDan",
    salutation: "Thân gửi",
    wish: "Chúc bạn một mùa lễ thật ấm áp, hạnh phúc và gặp thật nhiều may mắn trong năm mới!",
    note: "Đây là dữ liệu xem trước mẫu thiệp ngoài.",
    photoUrl: "",
    musicUrl: "",
    campaignTitle: "Xem trước mẫu",
  };
  let out = html;
  if (baseTag) {
    out = /<head[^>]*>/i.test(out)
      ? out.replace(/<head[^>]*>/i, (m) => `${m}\n${baseTag}`)
      : `${baseTag}\n${out}`;
  }
  out = out.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (full, key: string) => {
    return key in sample ? sample[key as keyof typeof sample] : full;
  });
  const dataScript = `<script>window.__CARD_DATA__ = ${JSON.stringify(sample).replace(/</g, "\\u003c")};</script>`;
  out = /<head[^>]*>/i.test(out)
    ? out.replace(/<head[^>]*>/i, (m) => `${m}\n${dataScript}`)
    : `${dataScript}\n${out}`;
  return out;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("cards");
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [templates, setTemplates] = useState<CustomTemplateItem[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [cardFilter, setCardFilter] = useState<"all" | "opened" | "unopened" | "pin" | "hidden">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  // Change Admin Password modal
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  // Campaign modal
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [editingCampId, setEditingCampId] = useState<string | null>(null);
  const [campForm, setCampForm] = useState({
    title: "",
    slug: "",
    subtitle: "",
    occasion: "noel" as OccasionType,
    customTemplateId: "",
    primaryColor: "#c41e3a",
    secondaryColor: "#f5c542",
    bgColor: "#0a1f1c",
    bgImageUrl: "",
    musicUrl: "",
    effects: { ...DEFAULT_EFFECTS_BY_OCCASION.noel } as CardEffects,
    expiresAt: "",
    isActive: true,
  });

  // Card modal
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cardForm, setCardForm] = useState({
    campaignId: "",
    recipientName: "",
    initials: "",
    salutation: "Thân gửi",
    senderName: "",
    wish: "",
    note: "",
    photoUrl: "",
    musicUrl: "",
    pin: "",
    clearPin: false,
    hasExistingPin: false,
    expiresAt: "",
    isActive: true,
  });

  // Import state
  const [importing, setImporting] = useState(false);

  // Template upload state
  const [tplName, setTplName] = useState("");
  const [tplDesc, setTplDesc] = useState("");
  const [tplFile, setTplFile] = useState<File | null>(null);
  const [uploadingTpl, setUploadingTpl] = useState(false);
  const [previewTpl, setPreviewTpl] = useState<CustomTemplateItem | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3800);
  }, []);

  const loadAll = useCallback(async () => {
    const [campRes, tplRes] = await Promise.all([
      fetch("/api/campaigns"),
      fetch("/api/templates"),
    ]);
    if (campRes.status === 401) {
      router.push("/admin/login");
      return;
    }
    const campData = (await campRes.json()) as { campaigns?: CampaignItem[] };
    const tplData = (await tplRes.json()) as { templates?: CustomTemplateItem[] };
    const list = campData.campaigns || [];
    setCampaigns(list);
    setTemplates(tplData.templates || []);

    setSelectedCampaignId((prev) => {
      if (prev && list.some((c) => c.id === prev)) return prev;
      return list[0]?.id || "";
    });
  }, [router]);

  const loadCards = useCallback(async (campId: string) => {
    const url = campId ? `/api/cards?campaignId=${encodeURIComponent(campId)}` : "/api/cards";
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as { cards?: CardItem[] };
      setCards(data.cards || []);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void loadCards(selectedCampaignId);
  }, [selectedCampaignId, loadCards]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const uploadMedia = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/media/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      showToast("err", data.error || "Tải file thất bại.");
      return null;
    }
    return data.url;
  };

  const copyCardLink = async (card: CardItem) => {
    const url = `${window.location.origin}/${card.campaign.slug}/${card.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(card.id);
    showToast("ok", `Đã copy link: ${url}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyAllLinks = async () => {
    if (filteredCards.length === 0) {
      showToast("err", "Không có thiệp nào để copy link.");
      return;
    }
    const lines = filteredCards.map(
      (c) => `${c.recipientName}: ${window.location.origin}/${c.campaign.slug}/${c.slug}`
    );
    await navigator.clipboard.writeText(lines.join("\n"));
    showToast("ok", `Đã copy ${lines.length} link vào clipboard!`);
  };

  const copyClientPortalLink = async (camp: CampaignItem) => {
    let token = camp.shareToken;
    if (!token) {
      const res = await fetch(`/api/campaigns/${camp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerateShareToken: true }),
      });
      if (!res.ok) {
        showToast("err", "Không thể tạo link trang gửi khách.");
        return;
      }
      const data = (await res.json()) as { campaign?: CampaignItem };
      token = data.campaign?.shareToken ?? null;
      await loadAll();
    }
    if (!token) return;
    const url = `${window.location.origin}/share/${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(`camp:${camp.id}`);
    showToast("ok", `Đã copy link trang gửi khách: ${url}`);
    setTimeout(() => setCopiedId((curr) => (curr === `camp:${camp.id}` ? null : curr)), 2000);
  };

  const regenerateClientPortalLink = async (camp: CampaignItem) => {
    if (!confirm(`Tạo lại link trang gửi khách cho "${camp.title}"? Link cũ sẽ mất hiệu lực.`)) {
      return;
    }
    const res = await fetch(`/api/campaigns/${camp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerateShareToken: true }),
    });
    if (res.ok) {
      const data = (await res.json()) as { campaign?: CampaignItem };
      await loadAll();
      if (data.campaign?.shareToken) {
        const url = `${window.location.origin}/share/${data.campaign.shareToken}`;
        await navigator.clipboard.writeText(url);
        showToast("ok", `Đã đổi & copy link mới: ${url}`);
      }
    }
  };

  const toLocalDateTimeInput = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const setCampaignExpiryDays = (days: number | null) => {
    if (days === null) {
      setCampForm((f) => ({ ...f, expiresAt: "" }));
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(23, 59, 0, 0);
    setCampForm((f) => ({ ...f, expiresAt: toLocalDateTimeInput(d.toISOString()) }));
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast("err", "Mật khẩu mới nhập lại không khớp.");
      return;
    }
    setSavingPwd(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        showToast("err", data.error || "Không thể đổi mật khẩu.");
        return;
      }
      setPwdModalOpen(false);
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("ok", data.message || "Đã đổi mật khẩu Admin thành công!");
    } finally {
      setSavingPwd(false);
    }
  };

  // Campaign handlers
  const openCreateCampaign = () => {
    setEditingCampId(null);
    const def = DEFAULT_COLORS_BY_OCCASION.noel;
    setCampForm({
      title: "",
      slug: "",
      subtitle: "",
      occasion: "noel",
      customTemplateId: templates[0]?.id || "",
      primaryColor: def.primaryColor,
      secondaryColor: def.secondaryColor,
      bgColor: def.bgColor,
      bgImageUrl: "",
      musicUrl: "",
      effects: { ...DEFAULT_EFFECTS_BY_OCCASION.noel },
      expiresAt: "",
      isActive: true,
    });
    setCampModalOpen(true);
  };

  const openEditCampaign = (c: CampaignItem) => {
    setEditingCampId(c.id);
    setCampForm({
      title: c.title,
      slug: c.slug,
      subtitle: c.subtitle,
      occasion: c.occasion,
      customTemplateId: c.customTemplateId || "",
      primaryColor: c.primaryColor,
      secondaryColor: c.secondaryColor,
      bgColor: c.bgColor,
      bgImageUrl: c.bgImageUrl,
      musicUrl: c.musicUrl,
      effects: parseEffects(c.effectsJson, c.occasion),
      expiresAt: toLocalDateTimeInput(c.expiresAt),
      isActive: c.isActive,
    });
    setCampModalOpen(true);
  };

  const saveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: campForm.title,
      slug: campForm.slug,
      subtitle: campForm.subtitle,
      occasion: campForm.occasion,
      customTemplateId: campForm.occasion === "custom" ? campForm.customTemplateId || null : null,
      primaryColor: campForm.primaryColor,
      secondaryColor: campForm.secondaryColor,
      bgColor: campForm.bgColor,
      bgImageUrl: campForm.bgImageUrl,
      musicUrl: campForm.musicUrl,
      effectsJson: JSON.stringify(campForm.effects),
      expiresAt: campForm.expiresAt ? new Date(campForm.expiresAt).toISOString() : null,
      autoUniqueSlug: !editingCampId,
      isActive: campForm.isActive,
    };

    const res = await fetch(editingCampId ? `/api/campaigns/${editingCampId}` : "/api/campaigns", {
      method: editingCampId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string; campaign?: CampaignItem };
    if (!res.ok) {
      showToast("err", data.error || "Không thể lưu chiến dịch.");
      return;
    }
    setCampModalOpen(false);
    showToast("ok", editingCampId ? "Đã cập nhật chiến dịch." : "Đã tạo chiến dịch mới.");
    await loadAll();
    if (!editingCampId && data.campaign) {
      setSelectedCampaignId(data.campaign.id);
    }
  };

  const deleteCampaign = async (c: CampaignItem) => {
    if (!confirm(`Xóa chiến dịch "${c.title}" và toàn bộ thiệp bên trong?`)) return;
    const res = await fetch(`/api/campaigns/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("ok", "Đã xóa chiến dịch.");
      await loadAll();
    }
  };

  // Card handlers
  const openCreateCard = () => {
    setEditingCardId(null);
    setCardForm({
      campaignId: selectedCampaignId || campaigns[0]?.id || "",
      recipientName: "",
      initials: "",
      salutation: "Thân gửi",
      senderName: "",
      wish: "",
      note: "",
      photoUrl: "",
      musicUrl: "",
      pin: "",
      clearPin: false,
      hasExistingPin: false,
      expiresAt: "",
      isActive: true,
    });
    setCardModalOpen(true);
  };

  const openEditCard = (card: CardItem) => {
    setEditingCardId(card.id);
    setCardForm({
      campaignId: card.campaignId,
      recipientName: card.recipientName,
      initials: card.initials,
      salutation: card.salutation,
      senderName: card.senderName,
      wish: card.wish,
      note: card.note,
      photoUrl: card.photoUrl,
      musicUrl: card.musicUrl,
      pin: "",
      clearPin: false,
      hasExistingPin: card.hasPin,
      expiresAt: toLocalDateTimeInput(card.expiresAt),
      isActive: card.isActive,
    });
    setCardModalOpen(true);
  };

  const saveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCardId && !cardForm.campaignId) {
      showToast("err", "Hãy tạo và chọn một chiến dịch trước.");
      return;
    }

    const res = await fetch(editingCardId ? `/api/cards/${editingCardId}` : "/api/cards", {
      method: editingCardId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingCardId
          ? {
              recipientName: cardForm.recipientName,
              salutation: cardForm.salutation,
              senderName: cardForm.senderName,
              wish: cardForm.wish,
              note: cardForm.note,
              photoUrl: cardForm.photoUrl,
              musicUrl: cardForm.musicUrl,
              pin: cardForm.pin,
              clearPin: cardForm.clearPin,
              expiresAt: cardForm.expiresAt ? new Date(cardForm.expiresAt).toISOString() : null,
              isActive: cardForm.isActive,
            }
          : {
              campaignId: cardForm.campaignId,
              recipientName: cardForm.recipientName,
              initials: cardForm.initials,
              salutation: cardForm.salutation,
              senderName: cardForm.senderName,
              wish: cardForm.wish,
              note: cardForm.note,
              photoUrl: cardForm.photoUrl,
              musicUrl: cardForm.musicUrl,
              pin: cardForm.pin,
              expiresAt: cardForm.expiresAt ? new Date(cardForm.expiresAt).toISOString() : null,
              isActive: cardForm.isActive,
            }
      ),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast("err", data.error || "Không thể lưu thiệp.");
      return;
    }
    setCardModalOpen(false);
    showToast("ok", editingCardId ? "Đã cập nhật thiệp." : "Đã tạo thiệp mới.");
    await Promise.all([loadCards(selectedCampaignId), loadAll()]);
  };

  const toggleCardActive = async (card: CardItem) => {
    const res = await fetch(`/api/cards/${card.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !card.isActive }),
    });
    if (res.ok) {
      showToast("ok", card.isActive ? "Đã ẩn thiệp." : "Đã mở lại thiệp.");
      await loadCards(selectedCampaignId);
    }
  };

  const deleteCard = async (card: CardItem) => {
    if (!confirm(`Xóa thiệp của "${card.recipientName}"?`)) return;
    const res = await fetch(`/api/cards/${card.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("ok", "Đã xóa thiệp.");
      await Promise.all([loadCards(selectedCampaignId), loadAll()]);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!selectedCampaignId) {
      showToast("err", "Hãy chọn chiến dịch trước khi import file.");
      return;
    }
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("campaignId", selectedCampaignId);
      fd.append("file", file);
      const res = await fetch("/api/cards/import", { method: "POST", body: fd });
      const data = (await res.json()) as {
        importedCount?: number;
        skippedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        showToast("err", data.error || "Import thất bại.");
        return;
      }
      showToast(
        "ok",
        `Đã nhập thành công ${data.importedCount ?? 0} thiệp${
          data.skippedCount ? ` (bỏ qua ${data.skippedCount} dòng thiếu dữ liệu)` : ""
        }.`
      );
      await Promise.all([loadCards(selectedCampaignId), loadAll()]);
    } finally {
      setImporting(false);
    }
  };

  // Template handlers
  const handleUploadTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplFile) {
      showToast("err", "Nhập tên mẫu và chọn file .html hoặc .zip.");
      return;
    }
    setUploadingTpl(true);
    try {
      const fd = new FormData();
      fd.append("name", tplName.trim());
      fd.append("description", tplDesc.trim());
      fd.append("file", tplFile);
      const res = await fetch("/api/templates", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast("err", data.error || "Không thể tải mẫu lên.");
        return;
      }
      setTplName("");
      setTplDesc("");
      setTplFile(null);
      showToast("ok", "Đã tải lên mẫu thiệp ngoài thành công!");
      await loadAll();
    } finally {
      setUploadingTpl(false);
    }
  };

  const openPreviewTemplate = async (tpl: CustomTemplateItem) => {
    const res = await fetch(`/api/templates/${tpl.id}`);
    if (res.ok) {
      const data = (await res.json()) as { template?: CustomTemplateItem };
      if (data.template) setPreviewTpl(data.template);
    }
  };

  const deleteTemplate = async (tpl: CustomTemplateItem) => {
    if (!confirm(`Xóa mẫu "${tpl.name}"?`)) return;
    const res = await fetch(`/api/templates/${tpl.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("ok", "Đã xóa mẫu.");
      await loadAll();
    }
  };

  const filteredCards = cards.filter((c) => {
    if (cardFilter === "opened" && c.viewCount <= 0) return false;
    if (cardFilter === "unopened" && c.viewCount > 0) return false;
    if (cardFilter === "pin" && !c.hasPin) return false;
    if (cardFilter === "hidden" && c.isActive) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.recipientName.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      c.initials.toLowerCase().includes(q) ||
      c.senderName.toLowerCase().includes(q)
    );
  });

  const activeCampaign = campaigns.find((c) => c.id === selectedCampaignId);
  const totalAllCards = campaigns.reduce((sum, c) => sum + (c._count?.cards ?? 0), 0);
  const openedInCamp = cards.filter((c) => c.viewCount > 0).length;
  const viewsInCamp = cards.reduce((sum, c) => sum + c.viewCount, 0);
  const pinInCamp = cards.filter((c) => c.hasPin).length;
  const openRate = cards.length > 0 ? Math.round((openedInCamp / cards.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      {/* Subtle ambient background */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 55% 35% at 50% -8%, rgba(34,197,94,0.08), transparent 65%), radial-gradient(ellipse 45% 35% at 90% 15%, rgba(245,197,66,0.08), transparent 60%)",
        }}
      />

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md ${
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
              : "border-rose-500/40 bg-rose-950/90 text-rose-200"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-700/70 bg-[#0f172a]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 shadow-lg shadow-rose-900/30">
                <Gift className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none text-white">Heartnote</p>
                <p className="mt-1 text-[11px] text-slate-400">Admin Studio</p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Trang chủ
            </Link>
            <button
              type="button"
              onClick={() => setPwdModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đổi mật khẩu</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-6">
        {/* KPI Overview Strip */}
        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-700/70 bg-[#1b2336]/80 p-4 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Chiến dịch
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-white">{campaigns.length}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              {campaigns.filter((c) => c.isActive).length} đang mở • {templates.length} mẫu HTML
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#1b2336]/80 p-4 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Thiệp chiến dịch này
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-amber-300">{cards.length}</p>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              Tổng hệ thống: {totalAllCards} thiệp
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#1b2336]/80 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Tỷ lệ đã mở
              </p>
              <span className="text-xs font-semibold tabular-nums text-emerald-400">{openRate}%</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-400">
              {openedInCamp}/{cards.length}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/60">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${openRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#1b2336]/80 p-4 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Lượt xem &amp; Bảo mật
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-sky-300">{viewsInCamp}</p>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {pinInCamp} thiệp có khóa PIN
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { key: "cards" as const, label: "Danh sách thiệp", count: cards.length, icon: FileSpreadsheet },
            { key: "campaigns" as const, label: "Chiến dịch / Dịp lễ", count: campaigns.length, icon: Sparkles },
            { key: "templates" as const, label: "Mẫu HTML/ZIP ngoài", count: templates.length, icon: FileCode2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                    active ? "bg-slate-950/15 text-slate-950" : "bg-white/10 text-slate-300"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: CARDS */}
        {tab === "cards" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  {campaigns.length === 0 ? (
                    <option value="">-- Chưa có chiến dịch --</option>
                  ) : (
                    campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {DEFAULT_COLORS_BY_OCCASION[c.occasion]?.emoji || "✨"} {c.title} (/{c.slug})
                      </option>
                    ))
                  )}
                </select>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tên, viết tắt, mã..."
                  className="w-56 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/api/cards/sample?format=xlsx"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  Mẫu .xlsx
                </a>
                <a
                  href="/api/cards/sample?format=json"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  Mẫu .json
                </a>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500/25">
                  <Upload className="h-3.5 w-3.5" />
                  {importing ? "Đang nhập..." : "Import Excel/JSON"}
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.json"
                    onChange={handleImportFile}
                    className="hidden"
                    disabled={importing}
                  />
                </label>
                {selectedCampaignId && activeCampaign && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyClientPortalLink(activeCampaign)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-400/35 bg-teal-500/15 px-3 py-2 text-xs font-medium text-teal-200 transition hover:bg-teal-500/25"
                      title="Copy 1 link riêng gửi cho người thuê để họ tự copy từng thiệp theo tên"
                    >
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Link trang gửi khách
                    </button>
                    <button
                      type="button"
                      onClick={() => regenerateClientPortalLink(activeCampaign)}
                      className="inline-flex cursor-pointer items-center rounded-xl border border-slate-700 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      title="Đổi link trang gửi khách (thu hồi link cũ)"
                      aria-label="Đổi link trang gửi khách"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={copyAllLinks}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy tất cả link
                    </button>
                    <a
                      href={`/api/cards/export?campaignId=${encodeURIComponent(selectedCampaignId)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Xuất Excel kèm link
                    </a>
                  </>
                )}
                <button
                  type="button"
                  onClick={openCreateCard}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm thiệp
                </button>
              </div>
            </div>

            {activeCampaign && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "all" as const, label: "Tất cả", count: cards.length },
                    { key: "opened" as const, label: "Đã mở", count: openedInCamp },
                    { key: "unopened" as const, label: "Chưa mở", count: cards.length - openedInCamp },
                    { key: "pin" as const, label: "Có PIN", count: pinInCamp },
                    { key: "hidden" as const, label: "Đang ẩn", count: cards.filter((c) => !c.isActive).length },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setCardFilter(f.key)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                        cardFilter === f.key
                          ? "border border-amber-400/40 bg-amber-400/15 text-amber-200"
                          : "border border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/10 hover:text-slate-200"
                      }`}
                    >
                      {f.label} <span className="opacity-70">({f.count})</span>
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400">
                  Link:{" "}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-300">
                    /{activeCampaign.slug}/&lt;viết-tắt&gt;-&lt;mã&gt;
                  </code>
                </span>
              </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-slate-700/70 bg-[#1b2336]/75 backdrop-blur-md">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Người nhận</th>
                    <th className="px-4 py-3">Đường dẫn</th>
                    <th className="px-4 py-3">Người gửi</th>
                    <th className="px-4 py-3">Bảo mật</th>
                    <th className="px-4 py-3">Lượt xem</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredCards.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        Chưa có thiệp nào. Nhấn “Thêm thiệp” hoặc “Import Excel/JSON” để bắt đầu.
                      </td>
                    </tr>
                  ) : (
                    filteredCards.map((card) => {
                      const effExp = card.expiresAt || card.campaign.expiresAt;
                      const isExpired = Boolean(effExp && new Date(effExp).getTime() < Date.now());
                      return (
                      <tr
                        key={card.id}
                        className={`transition hover:bg-white/[0.03] ${!card.isActive || isExpired ? "opacity-65" : ""}`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-white">{card.recipientName}</span>
                            {!card.isActive && (
                              <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-200">
                                Đang ẩn
                              </span>
                            )}
                            {isExpired && (
                              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                                Hết hạn
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400">{card.salutation}</div>
                        </td>
                        <td className="px-4 py-3">
                          <code className="rounded bg-white/5 px-2 py-1 text-xs text-amber-300">
                            /{card.campaign.slug}/{card.slug}
                          </code>
                        </td>
                        <td className="px-4 py-3 text-slate-300">{card.senderName || "—"}</td>
                        <td className="px-4 py-3">
                          {card.hasPin ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs text-amber-300">
                              <Lock className="h-3 w-3" /> Có PIN
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">Công khai</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {card.viewCount > 0 ? (
                            <div>
                              <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300">
                                {card.viewCount} lượt
                              </span>
                              {card.firstViewedAt && (
                                <div className="mt-1 text-[11px] text-slate-500">
                                  Lần đầu: {new Date(card.firstViewedAt).toLocaleDateString("vi-VN")}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">Chưa mở</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyCardLink(card)}
                              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                              title="Copy link"
                            >
                              {copiedId === card.id ? (
                                <Check className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                            <a
                              href={`/${card.campaign.slug}/${card.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                              title="Mở xem thử"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => toggleCardActive(card)}
                              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                              title={card.isActive ? "Ẩn thiệp" : "Hiện thiệp"}
                            >
                              {card.isActive ? (
                                <Eye className="h-4 w-4 text-emerald-300" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-slate-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditCard(card)}
                              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                              title="Sửa"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCard(card)}
                              className="cursor-pointer rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                              title="Xóa"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CAMPAIGNS */}
        {tab === "campaigns" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Mỗi chiến dịch tương ứng một dịp lễ và tiền tố đường dẫn (vd{" "}
                <code className="text-amber-300">/noel/...</code>).
              </p>
              <button
                type="button"
                onClick={openCreateCampaign}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
              >
                <Plus className="h-4 w-4" />
                Tạo chiến dịch
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((c) => {
                const meta =
                  DEFAULT_COLORS_BY_OCCASION[c.occasion] ?? DEFAULT_COLORS_BY_OCCASION.custom;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-5"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-3xl">{meta.emoji}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs ${
                          c.isActive
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {c.isActive ? "Đang mở" : "Đang ẩn"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-white">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">/{c.slug} · {c._count?.cards ?? 0} thiệp</p>
                    {c.occasion === "custom" && c.customTemplate && (
                      <p className="mt-2 inline-flex w-fit items-center gap-1 rounded bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-200">
                        <FileCode2 className="h-3 w-3" /> {c.customTemplate.name}
                      </p>
                    )}

                    {/* Copy link trang gửi khách */}
                    <div className="mt-4 flex items-center gap-1.5 rounded-xl border border-teal-400/25 bg-slate-950/70 p-1.5 pl-3">
                      <Link2 className="h-3.5 w-3.5 shrink-0 text-teal-400" aria-hidden="true" />
                      <span
                        className="min-w-0 flex-1 truncate font-mono text-[11px] text-slate-300"
                        title={c.shareToken ? `/share/${c.shareToken}` : "Bấm Copy để tạo link"}
                      >
                        {c.shareToken ? `/share/${c.shareToken}` : "Chưa có link chia sẻ"}
                      </span>
                      {c.shareToken && (
                        <a
                          href={`/share/${c.shareToken}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                          title="Mở trang gửi khách"
                          aria-label="Mở trang gửi khách"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => regenerateClientPortalLink(c)}
                        className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                        title="Đổi link trang gửi khách (thu hồi link cũ)"
                        aria-label="Đổi link trang gửi khách"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyClientPortalLink(c)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                          copiedId === `camp:${c.id}`
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-teal-500/20 text-teal-200 hover:bg-teal-500/30"
                        }`}
                        title="Copy link trang chia sẻ cho người dùng tự lấy link"
                      >
                        {copiedId === `camp:${c.id}` ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Đã copy
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2 pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => openEditCampaign(c)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Chỉnh sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCampaign(c)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-rose-300 hover:bg-rose-500/20"
                        title="Xóa"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: CUSTOM TEMPLATES */}
        {tab === "templates" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Tải lên mẫu HTML / ZIP tùy chỉnh
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-slate-400">
                    Đặt các biến{" "}
                    <code className="text-amber-300">{"{{recipientName}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{senderName}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{salutation}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{wish}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{note}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{photoUrl}}"}</code>,{" "}
                    <code className="text-amber-300">{"{{musicUrl}}"}</code> trong file HTML. Mẫu chạy trong{" "}
                    <strong>iframe sandbox</strong> để cách ly an toàn khỏi phiên Admin.
                  </p>
                </div>
                <a
                  href="/api/templates/starter"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-400/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  Tải file .html mẫu khởi đầu
                </a>
              </div>

              <form onSubmit={handleUploadTemplate} className="mt-5 grid gap-4 md:grid-cols-4">
                <input
                  type="text"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Tên mẫu (vd: Noel 3D Lung Linh)"
                  className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={tplDesc}
                  onChange={(e) => setTplDesc(e.target.value)}
                  placeholder="Mô tả ngắn (tùy chọn)"
                  className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <input
                  type="file"
                  accept=".html,.htm,.zip"
                  onChange={(e) => setTplFile(e.target.files?.[0] || null)}
                  className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-2.5 file:py-1 file:text-xs file:text-white"
                />
                <button
                  type="submit"
                  disabled={uploadingTpl}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  <Upload className="h-4 w-4" />
                  {uploadingTpl ? "Đang tải..." : "Tải mẫu lên"}
                </button>
              </form>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-slate-500">
                  Chưa có mẫu HTML/ZIP nào. Tải file khởi đầu ở trên rồi upload thử nhé!
                </div>
              ) : (
                templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-5"
                  >
                    <div className="flex items-start justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs text-indigo-200">
                        {tpl.hasZipAssets ? "Gói ZIP" : "HTML đơn"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {tpl._count?.campaigns ?? 0} chiến dịch dùng
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-white">{tpl.name}</h3>
                    <p className="mt-1 flex-1 text-xs text-slate-400">
                      {tpl.description || "Không có mô tả"}
                    </p>
                    <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => openPreviewTemplate(tpl)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Xem trước
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTemplate(tpl)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* CAMPAIGN MODAL */}
      {campModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingCampId ? "Chỉnh sửa chiến dịch" : "Tạo chiến dịch mới"}
              </h2>
              <button
                type="button"
                onClick={() => setCampModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveCampaign} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Tên chiến dịch *</label>
                  <input
                    required
                    value={campForm.title}
                    onChange={(e) => setCampForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Giáng Sinh 2026"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Slug đường dẫn</label>
                  <input
                    value={campForm.slug}
                    onChange={(e) => setCampForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="noel (bỏ trống tự tạo)"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Phụ đề</label>
                <input
                  value={campForm.subtitle}
                  onChange={(e) => setCampForm((f) => ({ ...f, subtitle: e.target.value }))}
                  placeholder="Gửi tặng bạn chút ấm áp mùa lễ"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Mẫu dịp lễ</label>
                  <select
                    value={campForm.occasion}
                    onChange={(e) => {
                      const occ = e.target.value as OccasionType;
                      const def = DEFAULT_COLORS_BY_OCCASION[occ];
                      setCampForm((f) => ({
                        ...f,
                        occasion: occ,
                        primaryColor: def.primaryColor,
                        secondaryColor: def.secondaryColor,
                        bgColor: def.bgColor,
                        effects: { ...DEFAULT_EFFECTS_BY_OCCASION[occ] },
                      }));
                    }}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="noel">🎄 Noel (Cây thông + Tuyết)</option>
                    <option value="tet">🧧 Tết (Hoa + Pháo hoa + Lì xì)</option>
                    <option value="birthday">🎂 Sinh nhật / Chung (Bóng bay + Confetti)</option>
                    <option value="custom">✨ Mẫu HTML/ZIP ngoài</option>
                  </select>
                </div>

                {campForm.occasion === "custom" && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Chọn mẫu đã tải lên</label>
                    <select
                      value={campForm.customTemplateId}
                      onChange={(e) =>
                        setCampForm((f) => ({ ...f, customTemplateId: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="">-- Chọn mẫu --</option>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {campForm.occasion !== "custom" && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">Màu chính</label>
                      <input
                        type="color"
                        value={campForm.primaryColor}
                        onChange={(e) =>
                          setCampForm((f) => ({ ...f, primaryColor: e.target.value }))
                        }
                        className="h-10 w-full cursor-pointer rounded-lg border border-white/15 bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">Màu nhấn</label>
                      <input
                        type="color"
                        value={campForm.secondaryColor}
                        onChange={(e) =>
                          setCampForm((f) => ({ ...f, secondaryColor: e.target.value }))
                        }
                        className="h-10 w-full cursor-pointer rounded-lg border border-white/15 bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">Màu nền</label>
                      <input
                        type="color"
                        value={campForm.bgColor}
                        onChange={(e) => setCampForm((f) => ({ ...f, bgColor: e.target.value }))}
                        className="h-10 w-full cursor-pointer rounded-lg border border-white/15 bg-slate-950"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">Hiệu ứng</label>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-200">
                      {(
                        [
                          ["snow", "Tuyết rơi"],
                          ["fireworks", "Pháo hoa"],
                          ["petals", "Hoa rơi"],
                          ["confetti", "Confetti"],
                          ["balloons", "Bóng bay"],
                        ] as const
                      ).map(([key, label]) => (
                        <label key={key} className="inline-flex cursor-pointer items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={campForm.effects[key]}
                            onChange={(e) =>
                              setCampForm((f) => ({
                                ...f,
                                effects: { ...f.effects, [key]: e.target.checked },
                              }))
                            }
                            className="accent-amber-400"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-300">Ảnh nền (URL hoặc upload)</label>
                <div className="flex gap-2">
                  <input
                    value={campForm.bgImageUrl}
                    onChange={(e) => setCampForm((f) => ({ ...f, bgImageUrl: e.target.value }))}
                    placeholder="https://... hoặc upload file"
                    className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMedia(file);
                        if (url) setCampForm((f) => ({ ...f, bgImageUrl: url }));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Nhạc nền mặc định (URL hoặc upload .mp3)</label>
                <div className="flex gap-2">
                  <input
                    value={campForm.musicUrl}
                    onChange={(e) => setCampForm((f) => ({ ...f, musicUrl: e.target.value }))}
                    placeholder="https://... hoặc upload mp3"
                    className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10">
                    Upload
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMedia(file);
                        if (url) setCampForm((f) => ({ ...f, musicUrl: url }));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    Hạn sử dụng link (tránh trùng link sau khi hết hạn)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { label: "7 ngày", days: 7 },
                      { label: "30 ngày", days: 30 },
                      { label: "90 ngày", days: 90 },
                      { label: "Vĩnh viễn", days: null },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setCampaignExpiryDays(preset.days)}
                        className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-amber-400/20 hover:text-amber-200"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="datetime-local"
                  value={campForm.expiresAt}
                  onChange={(e) => setCampForm((f) => ({ ...f, expiresAt: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Khi tạo mới, hệ thống tự gắn mã ngắn duy nhất vào slug để sự kiện mới không bao giờ trùng link cũ.
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={campForm.isActive}
                  onChange={(e) => setCampForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="accent-amber-400"
                />
                Mở công khai chiến dịch này
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCampModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
                >
                  Lưu chiến dịch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CARD MODAL */}
      {cardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingCardId ? "Chỉnh sửa thiệp" : "Thêm thiệp mới"}
              </h2>
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveCard} className="space-y-4">
              {!editingCardId && (
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Chiến dịch *</label>
                  <select
                    required
                    value={cardForm.campaignId}
                    onChange={(e) => setCardForm((f) => ({ ...f, campaignId: e.target.value }))}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} (/{c.slug})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Tên người nhận *</label>
                  <input
                    required
                    value={cardForm.recipientName}
                    onChange={(e) => setCardForm((f) => ({ ...f, recipientName: e.target.value }))}
                    placeholder="Nguyễn Văn An"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Tên viết tắt (tùy chọn)
                  </label>
                  <input
                    disabled={Boolean(editingCardId)}
                    value={cardForm.initials}
                    onChange={(e) => setCardForm((f) => ({ ...f, initials: e.target.value }))}
                    placeholder="Bỏ trống tự tạo (vd: nva)"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-50 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Xưng hô</label>
                  <input
                    value={cardForm.salutation}
                    onChange={(e) => setCardForm((f) => ({ ...f, salutation: e.target.value }))}
                    placeholder="Thân gửi"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Người gửi</label>
                  <input
                    value={cardForm.senderName}
                    onChange={(e) => setCardForm((f) => ({ ...f, senderName: e.target.value }))}
                    placeholder="Tên của bạn"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Lời chúc *</label>
                <textarea
                  required
                  rows={4}
                  value={cardForm.wish}
                  onChange={(e) => setCardForm((f) => ({ ...f, wish: e.target.value }))}
                  placeholder="Viết lời chúc của bạn..."
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Ghi chú nhỏ</label>
                <input
                  value={cardForm.note}
                  onChange={(e) => setCardForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="Ví dụ: Hẹn nhau tối nay đi cafe nhé"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">Ảnh đính kèm (URL hoặc upload)</label>
                <div className="flex gap-2">
                  <input
                    value={cardForm.photoUrl}
                    onChange={(e) => setCardForm((f) => ({ ...f, photoUrl: e.target.value }))}
                    placeholder="https://... hoặc upload ảnh"
                    className="flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMedia(file);
                        if (url) setCardForm((f) => ({ ...f, photoUrl: url }));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Mật khẩu / PIN riêng (tùy chọn — bỏ trống nếu mở xem ngay)
                </label>
                <input
                  type="text"
                  value={cardForm.pin}
                  onChange={(e) =>
                    setCardForm((f) => ({ ...f, pin: e.target.value, clearPin: false }))
                  }
                  placeholder={
                    cardForm.hasExistingPin
                      ? "Đang có mật khẩu (nhập mới để đổi)"
                      : "Ví dụ: 1234 hoặc ngày kỷ niệm"
                  }
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                {cardForm.hasExistingPin && (
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-rose-300">
                    <input
                      type="checkbox"
                      checked={cardForm.clearPin}
                      onChange={(e) =>
                        setCardForm((f) => ({ ...f, clearPin: e.target.checked, pin: "" }))
                      }
                      className="accent-rose-400"
                    />
                    Gỡ mật khẩu (chuyển thành mở xem ngay)
                  </label>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Hạn dùng riêng cho thiệp này (tùy chọn — bỏ trống để dùng hạn của chiến dịch)
                </label>
                <input
                  type="datetime-local"
                  value={cardForm.expiresAt}
                  onChange={(e) => setCardForm((f) => ({ ...f, expiresAt: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
                >
                  Lưu thiệp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE ADMIN PASSWORD MODAL */}
      {pwdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Đổi mật khẩu Admin</h3>
                  <p className="text-[11px] text-slate-400">
                    Băm một chiều bằng bcrypt — không thể dịch ngược
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPwdModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) =>
                    setPwdForm((f) => ({ ...f, currentPassword: e.target.value }))
                  }
                  placeholder="Nhập mật khẩu đang dùng (mặc định: admin123)"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm((f) => ({ ...f, newPassword: e.target.value }))}
                  placeholder="Nhập mật khẩu mới..."
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Nhập lại mật khẩu mới</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.confirmPassword}
                  onChange={(e) =>
                    setPwdForm((f) => ({ ...f, confirmPassword: e.target.value }))
                  }
                  placeholder="Xác nhận lại mật khẩu mới..."
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwdModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingPwd}
                  className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  {savingPwd ? "Đang lưu..." : "Cập nhật mật khẩu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW CUSTOM TEMPLATE MODAL */}
      {previewTpl && previewTpl.htmlContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
              <div>
                <h3 className="text-sm font-bold text-white">Xem trước: {previewTpl.name}</h3>
                <p className="text-[11px] text-slate-400">
                  Đang chạy trong iframe sandbox=&quot;allow-scripts&quot; với dữ liệu giả
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl border border-white/10 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("desktop")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                      previewMode === "desktop"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Máy tính
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("mobile")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                      previewMode === "mobile"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Điện thoại
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Đóng xem trước"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-950/90 p-3">
              <div
                className={`h-full overflow-hidden bg-slate-950 shadow-2xl transition-all duration-300 ${
                  previewMode === "mobile"
                    ? "w-[390px] max-w-full rounded-[2rem] border-4 border-slate-700"
                    : "w-full rounded-xl border border-white/10"
                }`}
              >
                <iframe
                  title={`Xem trước ${previewTpl.name}`}
                  srcDoc={renderPreviewHtml(
                    previewTpl.htmlContent,
                    previewTpl.id,
                    previewTpl.hasZipAssets
                  )}
                  sandbox="allow-scripts"
                  className="h-full w-full border-0 bg-slate-950"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
