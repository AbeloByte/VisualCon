import { redirect } from "next/navigation";

// The bench opens on the first figure.
export default function Home() {
  redirect("/fig/browser");
}
