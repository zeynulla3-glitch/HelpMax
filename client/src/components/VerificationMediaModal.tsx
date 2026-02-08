import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Download, Eye } from "lucide-react";
import { motion } from "framer-motion";

interface VerificationMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  idDocumentUrl?: string;
  selfieUrl?: string;
  ngoName?: string;
  adminReviewStatus?: string;
  reviewedAt?: Date;
}

export function VerificationMediaModal({
  isOpen,
  onClose,
  idDocumentUrl,
  selfieUrl,
  ngoName,
  adminReviewStatus,
  reviewedAt,
}: VerificationMediaModalProps) {
  const [activeTab, setActiveTab] = useState<"id" | "selfie" | "ngo">("id");

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "approved":
        return "text-green-600 bg-green-50";
      case "rejected":
        return "text-red-600 bg-red-50";
      default:
        return "text-yellow-600 bg-yellow-50";
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case "approved":
        return "✓ Approved";
      case "rejected":
        return "✗ Rejected";
      default:
        return "⏳ Pending Review";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Verification Documents</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 rounded-lg ${getStatusColor(adminReviewStatus)}`}
          >
            <div className="font-semibold">{getStatusText(adminReviewStatus)}</div>
            {reviewedAt && (
              <div className="text-sm">
                Reviewed: {new Date(reviewedAt).toLocaleDateString()}
              </div>
            )}
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 border-b">
            {idDocumentUrl && (
              <button
                onClick={() => setActiveTab("id")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "id"
                    ? "border-b-2 border-teal-600 text-teal-600"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                ID Document
              </button>
            )}
            {selfieUrl && (
              <button
                onClick={() => setActiveTab("selfie")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "selfie"
                    ? "border-b-2 border-teal-600 text-teal-600"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Selfie
              </button>
            )}
            {ngoName && (
              <button
                onClick={() => setActiveTab("ngo")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "ngo"
                    ? "border-b-2 border-teal-600 text-teal-600"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                NGO Endorsement
              </button>
            )}
          </div>

          {/* Content */}
          <div className="space-y-4">
            {activeTab === "id" && idDocumentUrl && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                <div className="bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={idDocumentUrl}
                    alt="ID Document"
                    className="w-full h-auto max-h-96 object-contain"
                  />
                </div>
                <a
                  href={idDocumentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700"
                >
                  <Download size={16} />
                  View Full Size
                </a>
              </motion.div>
            )}

            {activeTab === "selfie" && selfieUrl && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                <div className="bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={selfieUrl}
                    alt="Selfie"
                    className="w-full h-auto max-h-96 object-contain"
                  />
                </div>
                <a
                  href={selfieUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700"
                >
                  <Download size={16} />
                  View Full Size
                </a>
              </motion.div>
            )}

            {activeTab === "ngo" && ngoName && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3 bg-blue-50 p-4 rounded-lg"
              >
                <div className="font-semibold text-blue-900">NGO Endorsement</div>
                <div className="text-blue-800">
                  This listing has been endorsed by <strong>{ngoName}</strong>
                </div>
              </motion.div>
            )}
          </div>

          {/* Close Button */}
          <Button onClick={onClose} variant="outline" className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
