import { Component, OnInit } from '@angular/core';
import { AdminService } from '@services/admin.service';
import { AuthService }  from '@services/auth.service';
import { ChartData, ChartOptions, Plugin } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ViewChild, ElementRef, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CoursService }      from '@services/cours.service';
import { ReservationService } from '@services/reservation.service';
import { PaiementService }   from '@services/paiement.service';
import { AvisService }       from '@services/avis.service';
import { ContactService }    from '@services/contact.service';

Chart.register(...registerables);

/* ─── Palette centralisée ───────────────────────────────────
   Violet   : #818cf8  (remplace le rouge dans les graphiques)
   Rose     : #f9a8d4  (pastel rose)
   Bleu     : #93c5fd  (pastel bleu)
   Violet 2 : #c4b5fd  (pastel violet)
   Cyan     : #a5f3fc  (pastel cyan)
──────────────────────────────────────────────────────────── */
const VIOLET_MAIN = '#818cf8';
const PINK   = '#f9a8d4';
const BLUE   = '#93c5fd';
const VIOLET = '#c4b5fd';
const CYAN   = '#a5f3fc';

const TICK = '#64748b';
const GRID = 'rgba(255,255,255,0.05)';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  @ViewChild('chartReservations')     private refReservations!:     ElementRef<HTMLCanvasElement>;
  @ViewChild('chartPaiements')        private refPaiements!:        ElementRef<HTMLCanvasElement>;
  @ViewChild('chartAvis')             private refAvis!:             ElementRef<HTMLCanvasElement>;
  @ViewChild('chartCours')            private refCours!:            ElementRef<HTMLCanvasElement>;
  @ViewChild('chartContacts')         private refContacts!:         ElementRef<HTMLCanvasElement>;
  @ViewChild('chartReservationsJour') private refReservationsJour!: ElementRef<HTMLCanvasElement>;

  private charts: Chart[] = [];
  private reservationsData: any[] = [];
  private paiementsData:    any[] = [];
  private avisData:         any[] = [];
  private coursData:        any[] = [];
  private contactsData:     any[] = [];

  totalContacts     = 0;
  totalReservations = 0;
  totalPaiements    = 0;
  totalAvis         = 0;
  totalCours        = 0;
  chartsReady       = false;
  nomComplet        = '';
  totalMembres      = 0;
  loading           = true;
  error             = '';
  membres: any[]    = [];
  evolutionType: 'jour' | 'mois' | 'annee' = 'mois';

  /* ── Plugin texte centré du donut genre ── */
  centerTextPlugin: Plugin<'doughnut'> = {
    id: 'centerText',
    beforeDraw: (chart) => {
      const { ctx } = chart;
      const meta = chart.getDatasetMeta(0);
      if (!meta?.data.length) return;
      const x = meta.data[0].x;
      const y = meta.data[0].y;
      const total = (chart.data.datasets[0].data as number[]).reduce((a, b) => a + b, 0);
      ctx.save();
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.font         = 'bold 22px Arial';
      ctx.fillStyle    = '#e2e8f0';
      ctx.fillText(total.toString(), x, y - 10);
      ctx.font      = '12px Arial';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Total', x, y + 15);
      ctx.restore();
    }
  };

  public genderChartPlugins = [ChartDataLabels, this.centerTextPlugin];

  /* Donut genre : bleu pastel = hommes, rose pastel = femmes */
  genderChartData: ChartData<'doughnut', number[], string> = {
    labels: ['Hommes', 'Femmes'],
    datasets: [{
      data: [0, 0],
      backgroundColor: [BLUE, PINK],
      borderWidth: 0
    }]
  };

  genderChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { position: 'bottom', labels: { color: TICK } },
      datalabels: { color: '#fff', font: { weight: 'bold', size: 13 }, formatter: (v: number) => v }
    }
  };

  /* Line inscriptions : violet/bleu */
  creationChartData: ChartData<'line', number[], string> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Inscriptions',
      borderColor: BLUE,
      backgroundColor: 'rgba(147,197,253,0.10)',
      pointBackgroundColor: BLUE,
      pointRadius: 4,
      tension: 0.4,
      fill: true,
      borderWidth: 2
    }]
  };

  creationChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: TICK, font: { size: 12 } } },
      tooltip: { callbacks: { label: ctx => ` ${ctx.raw} inscription(s)` } }
    },
    scales: {
      x: { grid: { color: GRID }, ticks: { color: TICK } },
      y: { grid: { color: GRID }, ticks: { color: TICK, stepSize: 1, precision: 0 }, beginAtZero: true }
    }
  };

  constructor(
    private svc:        AdminService,
    private auth:       AuthService,
    private reservSvc:  ReservationService,
    private paiementSvc:PaiementService,
    private avisSvc:    AvisService,
    private coursSvc:   CoursService,
    private cdr:        ChangeDetectorRef,
    private contactSvc: ContactService,
  ) {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';

    forkJoin({
      membres:       this.svc.getMembres()              .pipe(catchError(() => of([]))),
      reservations:  this.reservSvc.getAllReservations() .pipe(catchError(() => of([]))),
      paiements:     this.paiementSvc.getTous()          .pipe(catchError(() => of([]))),
      avis:          this.avisSvc.getTous()              .pipe(catchError(() => of([]))),
      cours:         this.coursSvc.getCours()            .pipe(catchError(() => of([]))),
      listeContacts: this.contactSvc.getTous()           .pipe(catchError(() => of([]))),
    }).subscribe({
      next: (res) => {
        const toArray = (r: any) => {
          if (!r) return [];
          if (Array.isArray(r)) return r;
          return r?.data ?? r?.items ?? r?.membres ?? r?.contacts ?? r?.reservations ?? [];
        };

        this.membres          = toArray(res.membres);
        this.reservationsData = toArray(res.reservations);
        this.paiementsData    = toArray(res.paiements);
        this.avisData         = toArray(res.avis);
        this.coursData        = toArray(res.cours);
        this.contactsData     = toArray(res.listeContacts);
        this.totalContacts    = this.contactsData.length;

        const parseGenre = (m: any): 'homme' | 'femme' => {
          const g = (m.genre ?? '').toString().trim().toLowerCase();
          return ['h','homme','m'].includes(g) ? 'homme' : 'femme';
        };

        const hommes = this.membres.filter(m => parseGenre(m) === 'homme').length;
        const femmes = this.membres.filter(m => parseGenre(m) === 'femme').length;

        this.totalMembres      = hommes + femmes;
        this.totalReservations = this.reservationsData.length;
        this.totalPaiements    = this.paiementsData.length;
        this.totalAvis         = this.avisData.length;
        this.totalCours        = this.coursData.length;

        this.genderChartData = {
          labels: ['Hommes', 'Femmes'],
          datasets: [{ data: [hommes, femmes], backgroundColor: [BLUE, PINK], borderWidth: 0 }]
        };

        this.updateLineChart();
        this.loading     = false;
        this.chartsReady = true;
        this.cdr.detectChanges();
        this.buildAllCharts();
      },
      error: () => { this.error = 'Erreur serveur'; this.loading = false; }
    });
  }

  ngAfterViewInit(): void {
    if (this.chartsReady) this.buildAllCharts();
  }

  ngOnDestroy(): void {
    this.charts.forEach(c => c.destroy());
  }

  /* ════════ BUILDERS ════════ */

  private buildAllCharts(): void {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
    this.buildReservations();
    this.buildContacts();
    this.buildAvis();
    this.buildCours();
    this.buildReservationsParJour();
  }

  /* Donut réservations : 4 statuts → bleu, violet_main, rose, violet */
  private buildReservations(): void {
    if (!this.refReservations?.nativeElement) return;
    const counts: Record<string, number> = { Confirmee: 0, Annulee: 0, Rejetee: 0, EnAttente: 0 };
    this.reservationsData.forEach((r: any) => {
      const st = r.statut ?? '';
      if (counts[st] !== undefined) counts[st]++;
      else counts['EnAttente']++;
    });
    const c = new Chart(this.refReservations.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Confirmées', 'Annulées', 'Rejetées', 'En attente'],
        datasets: [{
          data: Object.values(counts),
          backgroundColor: [BLUE, VIOLET_MAIN, PINK, VIOLET],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        cutout: '65%',
        plugins: { legend: { display: false } }
      }
    });
    this.charts.push(c);
  }

  /* Line contacts : rose pastel */
  private buildContacts(): void {
    if (!this.refContacts?.nativeElement) return;

    const parJour: Record<string, number> = {};
    this.contactsData.forEach((c: any) => {
      const raw = c.envoyeLe;
      if (!raw) return;
      const d = new Date(raw);
      if (isNaN(d.getTime())) return;
      const key = d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
      parJour[key] = (parJour[key] ?? 0) + 1;
    });

    const sorted = Object.entries(parJour)
      .sort((a, b) => {
        const toDate = (s: string) => {
          const [day, month] = s.split('/');
          return new Date(2024, +month - 1, +day).getTime();
        };
        return toDate(a[0]) - toDate(b[0]);
      })
      .slice(-14);

    const labels = sorted.length ? sorted.map(e => e[0]) : ['Aucun'];
    const data   = sorted.length ? sorted.map(e => e[1]) : [0];

    const c = new Chart(this.refContacts.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          data,
          borderColor: PINK,
          backgroundColor: 'rgba(249,168,212,0.10)',
          pointBackgroundColor: PINK,
          pointRadius: 4,
          tension: 0.4,
          fill: true,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: TICK, font: { size: 10 } }, grid: { color: GRID } },
          y: { ticks: { color: TICK, stepSize: 1, precision: 0 }, grid: { color: GRID }, beginAtZero: true }
        }
      }
    });
    this.charts.push(c);
  }

  /* Bar avis : dégradé sans rouge — violet_main(★1) → bleu(★5) */
  private buildAvis(): void {
    if (!this.refAvis?.nativeElement) return;
    const notes = [0, 0, 0, 0, 0];
    this.avisData.forEach((a: any) => {
      const n = Math.round(Number(a.note ?? a.rating ?? a.score ?? 0));
      if (n >= 1 && n <= 5) notes[n - 1]++;
    });
    const c = new Chart(this.refAvis.nativeElement, {
      type: 'bar',
      data: {
        labels: ['★1', '★2', '★3', '★4', '★5'],
        datasets: [{
          data: notes,
          backgroundColor: [VIOLET_MAIN, PINK, VIOLET, CYAN, BLUE],
          borderRadius: 6,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: TICK }, grid: { color: GRID } },
          y: { ticks: { color: TICK, stepSize: 1 }, grid: { color: GRID }, beginAtZero: true }
        }
      }
    });
    this.charts.push(c);
  }

  /* Donut cours : palette pastel sans rouge */
  private buildCours(): void {
    if (!this.refCours?.nativeElement) return;

    const map: Record<string, number> = {};
    this.coursData.forEach((c: any) => {
      const cat = c.typeSeance ?? c.typeCours ?? c.categorie ?? c.type
               ?? c.nomCategorie ?? c.categorieNom ?? c.discipline
               ?? c.niveau ?? c.nom ?? 'Autre';
      map[cat] = (map[cat] ?? 0) + 1;
    });

    const labels = Object.keys(map).length  ? Object.keys(map)   : ['Aucun'];
    const data   = Object.values(map).length ? Object.values(map) : [0];
    const colors = [BLUE, PINK, VIOLET, CYAN, VIOLET_MAIN, '#818cf8', '#6ee7b7'];

    const c = new Chart(this.refCours.nativeElement, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderWidth: 0, hoverOffset: 6 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        cutout: '65%',
        plugins: { legend: { display: false } }
      }
    });
    this.charts.push(c);
  }

  /* Bar réservations par cours : palette pastel sans rouge */
  private buildReservationsParJour(): void {
    if (!this.refReservationsJour?.nativeElement) return;

    const parCours: Record<string, number> = {};
    this.reservationsData.forEach((r: any) => {
      const cours = r.nomCours ?? 'Autre';
      parCours[cours] = (parCours[cours] ?? 0) + 1;
    });

    const labels = Object.keys(parCours).length  ? Object.keys(parCours)   : ['Aucun'];
    const data   = Object.values(parCours).length ? Object.values(parCours) : [0];
    const colors = [BLUE, PINK, VIOLET, CYAN, VIOLET_MAIN, '#6ee7b7'];

    const c = new Chart(this.refReservationsJour.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: labels.map((_, i) => colors[i % colors.length]),
          borderRadius: 6,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: TICK, font: { size: 10 } }, grid: { color: GRID } },
          y: { ticks: { color: TICK, stepSize: 1, precision: 0 }, grid: { color: GRID }, beginAtZero: true }
        }
      }
    });
    this.charts.push(c);
  }

  /* ════════ Évolution inscriptions ════════ */
  updateLineChart(): void {
    if (!this.membres.length) return;

    const dates = this.membres
      .map(m => new Date(m.dateInscription ?? m.dateCreation ?? m.createdAt ?? m.created_at))
      .filter(d => !isNaN(d.getTime()));

    if (!dates.length) return;

    if (this.evolutionType === 'jour') {
      const parJour = new Array(31).fill(0);
      dates.forEach(d => parJour[d.getDate() - 1]++);
      this.creationChartData.labels                   = Array.from({ length: 31 }, (_, i) => `J-${i + 1}`);
      this.creationChartData.datasets[0].data         = parJour;
    } else if (this.evolutionType === 'mois') {
      const parMois = new Array(12).fill(0);
      dates.forEach(d => parMois[d.getMonth()]++);
      this.creationChartData.labels                   = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
      this.creationChartData.datasets[0].data         = parMois;
    } else {
      const years = dates.map(d => d.getFullYear());
      const min   = Math.min(...years);
      const max   = Math.max(...years);
      const parAnnee = new Array(max - min + 1).fill(0);
      dates.forEach(d => parAnnee[d.getFullYear() - min]++);
      this.creationChartData.labels                   = Array.from({ length: max - min + 1 }, (_, i) => `${min + i}`);
      this.creationChartData.datasets[0].data         = parAnnee;
    }
  }

  setEvolution(type: 'jour' | 'mois' | 'annee'): void {
    this.evolutionType = type;
    this.updateLineChart();
  }
}