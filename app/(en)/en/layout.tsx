import RootShell, { shellMetadata } from "@/components/RootShell";

export const generateMetadata = () => shellMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
