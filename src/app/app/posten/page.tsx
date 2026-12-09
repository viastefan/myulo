import PostJobForm from "@/components/PostJobForm";
import { getLang } from "@/lib/i18n";

export default async function PostJobPage() {
  const lang = await getLang();
  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {lang === "de" ? "Job posten." : "Post a job."}
      </h1>
      <PostJobForm />
    </>
  );
}
