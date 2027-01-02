import { PdfDropScope } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { WorkspaceProviders } from "@/components/providers/workspace-providers";

export default function UploadPreviewPage() {
  return (
    <WorkspaceProviders>
      <PdfDropScope>
        <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
          <h1>Upload preview</h1>
          <ResumeForm />
        </main>
      </PdfDropScope>
    </WorkspaceProviders>
  );
}
