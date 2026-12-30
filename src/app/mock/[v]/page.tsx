import { Mock } from "../mock";
export default async function P({ params }: { params: Promise<{ v: string }> }) { return <Mock v={(await params).v} />; }
