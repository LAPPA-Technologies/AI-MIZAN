import SimulatorPage, { simulatorMetadata } from "../../../components/simulators/SimulatorPage";

export const generateMetadata = () => simulatorMetadata("delais");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SimulatorPage slug="delais" searchParams={searchParams} />;
}