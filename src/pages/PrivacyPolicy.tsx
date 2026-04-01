import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-10 max-w-3xl">
        <h1 className="text-3xl font-bold text-foreground mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground mb-4">
          Green Pages only uses your data to help you find nearby recycling spots and submit new locations.
        </p>
        <p className="text-muted-foreground mb-4">
          If you choose to use location features, your browser may request permission to access your current location.
          This location is used for map and distance functionality.
        </p>
        <p className="text-muted-foreground">
          Submitted contact information is used only for review and moderation of community submissions.
        </p>
      </main>
      <Footer />
    </div>
  );
}
