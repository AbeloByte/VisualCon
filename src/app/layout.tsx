import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { TooltipProvider } from "@/components/ui/Tooltip";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
    variable: "--font-jetbrains-mono",
    subsets: ["latin"],
});

// Saved theme and folded sidebar, applied before first paint so the page never flashes the wrong look.
const themeScript = `
try{
var d=document.documentElement, t=localStorage.getItem("theme");
if(t==="light"||t==="dark")d.dataset.theme=t;
if(localStorage.getItem("sidebar")==="folded")d.dataset.sidebar="folded"}
catch(e)
    {

    }
`;

export const metadata: Metadata = {
    title: "VisualCon",
    description:
        "Interactive isometric blueprints of how the browser really works.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
            suppressHydrationWarning
        >
            <head>
                {/* Apply the saved theme and index fold before first paint. */}
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="min-h-full flex flex-col">
                <TooltipProvider delayDuration={300}>
                    <MotionProvider>{children}</MotionProvider>
                </TooltipProvider>
            </body>
        </html>
    );
}
