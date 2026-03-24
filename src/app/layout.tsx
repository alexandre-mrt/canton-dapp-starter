import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "Canton dApp Starter",
	description: "Next.js starter template for building dApps on Canton Network",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return <html lang="en"><body>{children}</body></html>;
}
