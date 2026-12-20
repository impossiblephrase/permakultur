import RootShell, { shellMetadata } from "@/components/RootShell";

export const generateMetadata = () => shellMetadata("id");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="id">{children}</RootShell>;
}
