import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ChartCardProps {
  title: string;
  labels: string[];
  dataValues: number[];
  color?: string;
}

export default function ChartCard({
  title,
  labels,
  dataValues,
  color = "rgba(75,192,192,0.6)",
}: ChartCardProps) {
  const data = {
    labels,
    datasets: [
      {
        label: title,
        data: dataValues,
        backgroundColor: color,
      },
    ],
  };

  return (
    <div className="bg-white shadow-md rounded p-4">
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <Bar data={data} />
    </div>
  );
}
