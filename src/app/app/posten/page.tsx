import PostJobForm from "@/components/PostJobForm";
import ClientChat from "@/components/ClientChat";
import { getLang } from "@/lib/i18n";

export default async function PostJobPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Job posten." : "Post a job."}
      </h1>
      <div className="mt-8">
        <ClientChat />
      </div>
      <h2 className="font-display mt-12 text-lg font-medium text-ink">
        {de
          ? "Oder klassisch — als Projekt oder Quick Job posten"
          : "Or the classic way — post it as a project or quick job"}
      </h2>
      <PostJobForm />
    </>
  );
}
