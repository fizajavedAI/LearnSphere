"use client";

import React from "react";
import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import type { Certificate } from "@/types/database";

export function CertificateDownloadButton({ certificate }: { certificate: Certificate }) {
  const handleDownload = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // Background & Border
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, w, h, "F");
    doc.setDrawColor(23, 37, 84);
    doc.setLineWidth(6);
    doc.rect(28, 28, w - 56, h - 56);
    doc.setDrawColor(59, 130, 246);
    doc.setLineWidth(1.5);
    doc.rect(40, 40, w - 80, h - 80);

    // Header
    doc.setTextColor(23, 37, 84);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("LEARNSPHERE", w / 2, 95, { align: "center" });

    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("LEARN TODAY. LEAD TOMORROW.", w / 2, 115, { align: "center" });

    // Title
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(34);
    doc.text("Certificate of Completion", w / 2, 180, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(100, 116, 139);
    doc.text("This certifies that", w / 2, 225, { align: "center" });

    // Student Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.setTextColor(59, 130, 246);
    doc.text(certificate.student_name, w / 2, 272, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(100, 116, 139);
    doc.text("has successfully satisfied all curriculum lessons and mastery assessments for", w / 2, 315, {
      align: "center",
    });

    // Course Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(23, 37, 84);
    doc.text(certificate.course_title, w / 2, 360, { align: "center" });

    // Footer metadata
    const dateStr = new Date(certificate.issued_at).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(certificate.instructor_name, 160, 465, { align: "center" });
    doc.line(80, 446, 240, 446);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Course Instructor", 160, 482, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(dateStr, w / 2, 465, { align: "center" });
    doc.line(w / 2 - 80, 446, w / 2 + 80, 446);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Completion Date", w / 2, 482, { align: "center" });

    doc.setFont("courier", "bold");
    doc.setFontSize(11);
    doc.setTextColor(139, 92, 246);
    doc.text(certificate.certificate_code, w - 160, 465, { align: "center" });
    doc.line(w - 240, 446, w - 80, 446);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Verified Certificate ID", w - 160, 482, { align: "center" });

    doc.save(`LearnSphere-${certificate.certificate_code}.pdf`);
  };

  return (
    <button type="button" onClick={handleDownload} className="btn-primary text-xs">
      <Download className="h-4 w-4" />
      Download PDF
    </button>
  );
}
