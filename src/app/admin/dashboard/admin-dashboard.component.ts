import { Component, OnInit } from '@angular/core';
import { AdminService } from '@services/admin.service';
import { AuthService }  from '@services/auth.service';
import { ChartData, ChartOptions, Plugin } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  nomComplet = '';
  totalMembres = 0;
  loading = true;
  error = '';

  membres: any[] = [];
  evolutionType: 'jour' | 'mois' | 'annee' = 'mois';

  // ── PLUGIN POUR AFFICHER LE TOTAL AU CENTRE DU DONUT
  centerTextPlugin: Plugin<'doughnut'> = {
    id: 'centerText',
    beforeDraw: (chart) => {
      const { ctx } = chart;
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data.length) return;

      const x = meta.data[0].x;
      const y = meta.data[0].y;

      const data = chart.data.datasets[0].data as number[];
      const total = data.reduce((a, b) => a + b, 0);

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = 'bold 22px Arial';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(total.toString(), x, y - 10);

      ctx.font = '12px Arial';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Total', x, y + 15);
      ctx.restore();
    }
  };

  public genderChartPlugins = [ChartDataLabels, this.centerTextPlugin];

  genderChartData: ChartData<'doughnut', number[], string> = {
    labels: ['Hommes', 'Femmes'],
    datasets: [{ data: [0, 0], backgroundColor: ['rgba(79,70,229,0.85)','rgba(236,72,153,0.85)'], borderWidth: 2 }]
  };

  genderChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { position: 'bottom', labels: { color: '#64748b' } },
      datalabels: { color: '#fff', font: { weight: 'bold', size: 14 }, formatter: (value: number) => value }
    }
  };

  creationChartData: ChartData<'line', number[], string> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Inscriptions',
      borderColor: '#22c55e',
      backgroundColor: 'rgba(34,197,94,0.12)',
      pointBackgroundColor: '#22c55e',
      pointRadius: 4,
      tension: 0.4,
      fill: true
    }]
  };

  creationChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#64748b', font: { size: 12 } } },
      tooltip: { callbacks: { label: ctx => ` ${ctx.raw} inscription(s)` } }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#64748b' } },
      y: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#64748b', stepSize: 1, precision: 0 }, beginAtZero: true }
    }
  };

  constructor(private svc: AdminService, private auth: AuthService) {}

  ngOnInit(): void {
    this.svc.getMembres().subscribe({
      next: r => {
        this.membres = Array.isArray(r) ? r : (r?.membres ?? []);

        const parseGenre = (m: any): 'homme' | 'femme' => {
          const g = (m.genre ?? '').toString().trim().toLowerCase();
          if (['h','homme','m'].includes(g)) return 'homme';
          return 'femme';
        };

        const hommes = this.membres.filter(m => parseGenre(m) === 'homme').length;
        const femmes = this.membres.filter(m => parseGenre(m) === 'femme').length;
        this.totalMembres = hommes + femmes;

        this.genderChartData = {
          labels: ['Hommes', 'Femmes'],
          datasets: [{ data: [hommes, femmes], backgroundColor: ['rgba(79,70,229,0.85)','rgba(236,72,153,0.85)'] }]
        };

        this.updateLineChart();
        this.loading = false;
      },
      error: () => { this.error = 'Erreur serveur'; this.loading = false; }
    });
  }

  // ── MÉTHODE POUR METTRE À JOUR LE LINE CHART
  updateLineChart() {
    if (!this.membres.length) return;

    const dates = this.membres
      .map(m => new Date(m.dateInscription ?? m.dateCreation ?? m.createdAt ?? m.created_at))
      .filter(d => !isNaN(d.getTime()));

    if (!dates.length) return;

    if (this.evolutionType === 'jour') {
      const parJour = new Array(31).fill(0);
      dates.forEach(d => parJour[d.getDate() - 1]++);
      this.creationChartData.labels = Array.from({ length: 31 }, (_, i) => `J-${i+1}`);
      this.creationChartData.datasets[0].data = parJour;
    } else if (this.evolutionType === 'mois') {
      const parMois = new Array(12).fill(0);
      dates.forEach(d => parMois[d.getMonth()]++);
      this.creationChartData.labels = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
      this.creationChartData.datasets[0].data = parMois;
    } else if (this.evolutionType === 'annee') {
      const years = dates.map(d => d.getFullYear());
      const min = Math.min(...years);
      const max = Math.max(...years);
      const parAnnee = Array(max - min + 1).fill(0);
      dates.forEach(d => parAnnee[d.getFullYear() - min]++);
      this.creationChartData.labels = Array.from({ length: max - min + 1 }, (_, i) => `${min + i}`);
      this.creationChartData.datasets[0].data = parAnnee;
    }
  }

  // ── MÉTHODE POUR CHANGER LE TYPE D'ÉVOLUTION
  setEvolution(type: 'jour' | 'mois' | 'annee') {
    this.evolutionType = type;
    this.updateLineChart();
  }
}