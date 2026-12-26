import { CertificateChecker } from "@/ui/CertificateChecker";
import { Logo } from "@/ui/Logo";

export default function HomePage() {
  return (
    <div className="hatched min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col border-line bg-white xl:border-x">
        <header className="crossed flex items-center justify-between gap-6 border-b border-line px-5 py-5 sm:px-10">
          <Logo />
          <span className="text-sm text-muted">Unofficial prototype</span>
        </header>
        <main className="flex-1">
          <CertificateChecker />
        </main>
        <footer className="crossed-top border-t border-line px-5 py-6 text-sm text-muted sm:px-10">
          <p className="max-w-prose">
            This tool reports what the certificate states. Only the insurance policy itself proves coverage. Images of
            the pages are sent to the Claude API to be read, and this app does not keep a copy.
          </p>
        </footer>
      </div>
    </div>
  );
}
