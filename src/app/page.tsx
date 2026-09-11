import { redirect } from "next/navigation";
import { workspace } from "@/workspaces";

export default function Home() {
  redirect(`/${workspace.categories[0].id}`);
}
