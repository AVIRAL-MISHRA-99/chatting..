// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./api/auth/[...nextauth]/route";
import Providers from "./providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Dynamic metadata based on logged-in user
export async function generateMetadata(): Promise<Metadata> {
  const session = await getServerSession(authOptions);

  const title = session?.user?.fullName
    ? `Chat - ${session.user.fullName}`
    : "Chat Flow";

  const description = "Chat Smarter. Connect Faster";

  // fallback to app logo if user has no profile image
  const image = session?.user?.image || "/output.png";

  return {
    title,
    description,
    icons: {
      icon: "/output.png",         // favicon in browser tab
      shortcut: "/output.png",     // ensures browsers use it as shortcut icon
      apple: "/output.png",        // for iOS devices
    },
    openGraph: {
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "App Preview",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
