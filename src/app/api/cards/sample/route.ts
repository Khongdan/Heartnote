import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

const SAMPLE_ROWS = [
  {
    "Tên người nhận": "Nguyễn Văn An",
    "Tên viết tắt": "nva",
    "Xưng hô": "Thân gửi",
    "Người gửi": "KhongDan",
    "Lời chúc": "Chúc bạn một mùa lễ thật ấm áp, vui vẻ và tràn ngập yêu thương!",
    "Ảnh đính kèm": "",
    "Ghi chú": "Nhớ giữ sức khỏe nhé!",
    "Mật khẩu": "",
  },
  {
    "Tên người nhận": "Trần Thị Minh",
    "Tên viết tắt": "",
    "Xưng hô": "Gửi người đặc biệt",
    "Người gửi": "KhongDan",
    "Lời chúc": "Cảm ơn em đã luôn đồng hành cùng anh trong suốt năm qua.",
    "Ảnh đính kèm": "",
    "Ghi chú": "Có đặt mã PIN bảo vệ",
    "Mật khẩu": "1234",
  },
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const format = (searchParams.get("format") || "xlsx").toLowerCase();

  if (format === "json") {
    const jsonSample = [
      {
        recipientName: "Nguyễn Văn An",
        initials: "nva",
        salutation: "Thân gửi",
        senderName: "KhongDan",
        wish: "Chúc bạn một mùa lễ thật ấm áp, vui vẻ và tràn ngập yêu thương!",
        photoUrl: "",
        note: "Nhớ giữ sức khỏe nhé!",
        pin: "",
      },
      {
        recipientName: "Trần Thị Minh",
        initials: "",
        salutation: "Gửi người đặc biệt",
        senderName: "KhongDan",
        wish: "Cảm ơn em đã luôn đồng hành cùng anh trong suốt năm qua.",
        photoUrl: "",
        note: "Có đặt mã PIN bảo vệ",
        pin: "1234",
      },
    ];
    return new NextResponse(JSON.stringify(jsonSample, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="mau-danh-sach-thiep.json"',
      },
    });
  }

  const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "MauThiep");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="mau-danh-sach-thiep.xlsx"',
    },
  });
}
