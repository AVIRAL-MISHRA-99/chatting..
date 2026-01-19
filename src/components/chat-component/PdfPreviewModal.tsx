"use client";

import { Dialog, DialogContent, DialogTitle, IconButton, Box, Button, Stack, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Document, Page, pdfjs } from "react-pdf";
import { useState, useEffect } from "react";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface PdfPreviewModalProps {
  open: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName: string;
}

export default function PdfPreviewModal({ open, onClose, fileUrl, fileName }: PdfPreviewModalProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.3);
  const [isClient, setIsClient] = useState(false);

  // Only render PDF in client to avoid SSR errors
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1); // reset to first page
  };

  const handlePrev = () => setPageNumber((prev) => (prev > 1 ? prev - 1 : prev));
  const handleNext = () => setPageNumber((prev) => (prev < (numPages || 1) ? prev + 1 : prev));
  const zoomIn = () => setScale((prev) => prev + 0.2);
  const zoomOut = () => setScale((prev) => (prev > 0.4 ? prev - 0.2 : prev));

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isClient) return null; // skip SSR

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontWeight: 600,
        }}
      >
        {fileName}
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#f4f4f4",
          height: "80vh",
        }}
      >
        {/* Controls: pagination, zoom, download */}
        {numPages && (
          <Stack direction="row" spacing={1} mb={1} alignItems="center" flexWrap="wrap" justifyContent="center">
            <Button variant="outlined" size="small" onClick={handlePrev} disabled={pageNumber <= 1}>
              Prev
            </Button>
            <Typography variant="body2">
              Page {pageNumber} / {numPages}
            </Typography>
            <Button variant="outlined" size="small" onClick={handleNext} disabled={pageNumber >= numPages}>
              Next
            </Button>
            <Button variant="outlined" size="small" onClick={zoomOut}>
              ➖
            </Button>
            <Button variant="outlined" size="small" onClick={zoomIn}>
              ➕
            </Button>
            <Button variant="contained" size="small" color="primary" onClick={handleDownload}>
              ⬇ Download
            </Button>
          </Stack>
        )}

        {/* PDF Document */}
        <Box
          sx={{
            overflow: "auto",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            flexGrow: 1,
          }}
        >
          <Document
            file={fileUrl}
            onLoadSuccess={handleLoadSuccess}
            loading={<Typography>Loading PDF...</Typography>}
          >
            <Page pageNumber={pageNumber} scale={scale} />
          </Document>
        </Box>
      </DialogContent>
    </Dialog>
  );
}