import SimulatorPage, { simulatorMetadata } from "../../../components/simulators/SimulatorPage";

export const generateMetadata = () => simulatorMetadata("salaire");

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SimulatorPage slug="salaire" searchParams={searchParams} />;
}