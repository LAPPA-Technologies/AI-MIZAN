import SimulatorPage, { simulatorMetadata } from "../../../components/simulators/SimulatorPage";

export const generateMetadata = ({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) =>
  simulatorMetadata("heures-supplementaires", searchParams);

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <SimulatorPage slug="heures-supplementaires" searchParams={searchParams} />;
}