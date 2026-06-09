import {
  Component, OnInit, AfterViewInit,
  ViewChild, ElementRef, OnDestroy, ChangeDetectorRef
} from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { SuperAdminService }     from '@services/superadmin.service';
import { AuthService }           from '@services/auth.service';
import { PlanAbonnementService } from '@services/plan-abonnement.service';
import { CoachService }          from '@services/coach.service';
import { PaiementService }       from '@services/paiement.service';
import { ReservationService }    from '@services/reservation.service';
import { AvisService }           from '@services/avis.service';
Chart.register(...registerables);

@Component({
  selector:    'app-sa-dashboard',
  templateUrl: './sa-dashboard.component.html',
  styleUrls:   ['./sa-dashboard.component.css']
})
export class SaDashboardComponent implements OnInit, AfterViewInit, OnDestroy {

  /* ── Compteurs ─────────────────────────────────── */
  nomComplet        = '';
  totalAdmins       = 0;
  totalSuperAdmins  = 0;
  totalPlans        = 0;
  totalCoachs       = 0;
  totalPaiements    = 0;
  totalReservations = 0;
  loading           = true;
  chartsReady       = false;
  private statsData: any[] = []; 

  /* ── Canvas refs ───────────────────────────────── */
  //@ViewChild('chartPaiements')    private refPaiements!:    ElementRef<HTMLCanvasElement>;
  @ViewChild('chartCoachs')       private refCoachs!:       ElementRef<HTMLCanvasElement>;
  @ViewChild('chartReservations') private refReservations!: ElementRef<HTMLCanvasElement>;
  @ViewChild('chartCours')        private refCours!:        ElementRef<HTMLCanvasElement>;
  //@ViewChild('chartStatuts')      private refStatuts!:      ElementRef<HTMLCanvasElement>;
  @ViewChild('chartAvis')         private refAvis!:         ElementRef<HTMLCanvasElement>;
  @ViewChild('chartPlans') private refPlans!: ElementRef<HTMLCanvasElement>;


  private charts: Chart[] = [];

  /* ── Données brutes ────────────────────────────── */
  private paiementsData:    any[] = [];
  private coachsData:       any[] = [];
  private reservationsData: any[] = [];
  private avisData:         any[] = [];

  constructor(
    private svc:         SuperAdminService,
    private auth:        AuthService,
    private planSvc:     PlanAbonnementService,
    private coachSvc:    CoachService,
    private paiementSvc: PaiementService,
    private reservSvc:   ReservationService,
    private avisSvc:     AvisService,
    private cdr:         ChangeDetectorRef
  ) {}

  /* ════════════════════════════════════════════════
     UTILITAIRE : extraire un tableau depuis n'importe
     quelle forme de réponse API
  ════════════════════════════════════════════════ */
  private toArray(res: any): any[] {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    /* { data: [...] } */
    if (Array.isArray(res.data)) return res.data;
    /* { items: [...] } */
    if (Array.isArray(res.items)) return res.items;
    /* { admins: [...] } */
    const firstArrayKey = Object.keys(res).find(k => Array.isArray(res[k]));
    if (firstArrayKey) return res[firstArrayKey];
    return [];
  }

  /* Extraire un entier (count ou longueur du tableau) */
  private toCount(res: any): number {
    if (!res) return 0;
    if (typeof res === 'number') return res;
    if (typeof res.count === 'number') return res.count;
    if (typeof res.total === 'number') return res.total;
    return this.toArray(res).length;
  }

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    this.nomComplet = u ? `${u.prenom} ${u.nom}` : '';

    forkJoin({
      admins:       this.svc.getAdmins()            .pipe(catchError(() => of([]))),
      superAdmins:  this.svc.getSuperAdmins()        .pipe(catchError(() => of([]))),
      plans:        this.planSvc.getAll()             .pipe(catchError(() => of([]))),
      coachs:       this.coachSvc.getCoachs()         .pipe(catchError(() => of([]))),
      paiements:    this.paiementSvc.getTous()        .pipe(catchError(() => of([]))),
        stats:        this.paiementSvc.getStats()       .pipe(catchError(() => of([]))),  // ← AJOUT
      reservations: this.reservSvc.getAllReservations().pipe(catchError(() => of([]))),
      avis:         this.avisSvc.getTous()            .pipe(catchError(() => of([]))),
    }).subscribe({
      next: (res) => {

        /* ── DEBUG : retire ces logs une fois tout vérifié ── */
        console.log('ADMINS raw',       res.admins);
        console.log('SUPERADMINS raw',  res.superAdmins);
        console.log('PLANS raw',        res.plans);
        console.log('COACHS raw',       res.coachs);
        console.log('PAIEMENTS raw',    res.paiements);
        console.log('RESERVATIONS raw', res.reservations);
        console.log('AVIS raw',         res.avis);

        /* ── Compteurs ── */
        this.totalAdmins       = this.toCount(res.admins);
        this.totalSuperAdmins  = this.toCount(res.superAdmins);
        this.totalPlans        = this.toArray(res.plans).length;
        this.coachsData        = this.toArray(res.coachs);
        this.totalCoachs       = this.coachsData.length;
        this.paiementsData     = this.toArray(res.paiements);
        this.totalPaiements    = this.paiementsData.length;
        this.reservationsData  = this.toArray(res.reservations);
        this.avisData          = this.toArray(res.avis);

        /* ── Réservations confirmées ── */
        this.totalReservations = this.reservationsData.filter((r: any) =>
          r.statut === 'Confirmee'
        ).length;
        this.statsData = this.toArray(res.stats);
        /* ── Afficher puis construire les charts ── */
        this.loading     = false;
        this.chartsReady = true;
        this.cdr.detectChanges();
        this.buildAllCharts();
      },
      error: (e) => {
        console.error('forkJoin error', e);
        this.loading = false;
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.chartsReady) this.buildAllCharts();
  }

  ngOnDestroy(): void {
    this.charts.forEach(c => c.destroy());
  }

  /* ════════════════════════════════════════════════
     HELPERS CHART.JS
  ════════════════════════════════════════════════ */
  private get isDark(): boolean {
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  private get grid(): string {
    return this.isDark ? 'rgba(244,160,160,0.08)' : 'rgba(244,160,160,0.15)';
  }
  private get tick(): string {
    return this.isDark ? '#a08888' : '#907878';
  }
  private xyScales(yFmt?: (v: any) => string) {
    return {
      x: { ticks: { color: this.tick, font: { size: 11 } }, grid: { color: this.grid } },
      y: {
        ticks: { color: this.tick, font: { size: 11 },
                 ...(yFmt ? { callback: yFmt } : {}) },
        grid: { color: this.grid }
      }
    };
  }

  /* ════════════════════════════════════════════════
     BUILD ALL
  ════════════════════════════════════════════════ */
  private buildAllCharts(): void {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
    //if (!this.refPaiements?.nativeElement) return;

   // this.buildPaiements();
    this.buildCoachs();
    this.buildReservations();
    this.buildCours();
   // this.buildStatuts();
    this.buildAvis();
    this.buildPlans(); 
  }
  private buildPlans(): void {
  // Grouper par planNom — montants validés uniquement
  const map: Record<string, number> = {};

  this.paiementsData.forEach((p: any) => {
    const plan = p.planNom ?? p.nomPlan ?? 'Autre';
    const montant = Number(p.montant ?? 0);
    if (p.statut === 'Valide') {
      map[plan] = (map[plan] ?? 0) + montant;
    }
  });

  const labels = Object.keys(map).length ? Object.keys(map) : ['Aucun'];
  const data   = Object.values(map).length ? Object.values(map) : [0];
  const colors = [
    '#e8a0a0', '#f4a0a0', '#d4b0b0',
    '#c8c0c0', '#e0c8c8', '#dab8b8',
    '#ccc0c0', '#f0d0d0'
  ];
  const c = new Chart(this.refPlans.nativeElement, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Revenus validés (TND)',
        data,
        backgroundColor: colors.slice(0, labels.length),
        borderRadius: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: this.xyScales(
        (v: any) => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v + ' TND'
      )
    }
  });
  this.charts.push(c);
}

  /* ── 1. Paiements par mois ───────────────────── */
/* private buildPaiements(): void {
  const labels = ['Jan','Fév','Mar','Avr','Mai','Jun',
                  'Jul','Aoû','Sep','Oct','Nov','Déc'];
  const valides   = new Array(12).fill(0);
  const enAttente = new Array(12).fill(0);

  // Via statsData (StatJournalier[]) — chaque entrée a : jour, totalMontant, nombrePaiements
  // mais pas le statut → fallback sur paiementsData pour la décomposition validé/enAttente
  this.paiementsData.forEach((p: any) => {
    const raw = p.datePaiement ?? p.date ?? p.createdAt ?? p.dateCreation;
    if (!raw) return;
    const d = new Date(raw);
    if (isNaN(d.getTime())) return;
    const mois = d.getMonth();
    const montant = Number(p.montant ?? 0);
    if (!montant) return;

    const st = (p.statut ?? '').toLowerCase().replace(/\s/g, '');
    if (st === 'valide' || st === 'validé' || st === 'paid') {
      valides[mois] += montant;
    } else if (st === 'enattente' || st === 'pending') {
      enAttente[mois] += montant;
    }
  });

  console.log('Revenus validés par mois :', valides);
  console.log('En attente par mois :', enAttente);

  const c = new Chart(this.refPaiements.nativeElement, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Validés',    data: valides,   backgroundColor: '#e03030', borderRadius: 4 },
        { label: 'En attente', data: enAttente, backgroundColor: '#fbbf24', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: this.xyScales(
        (v: any) => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v
      )
    }
  });
  this.charts.push(c);
}*/

  /* ── 2. Coachs par spécialité ────────────────── */
  private buildCoachs(): void {
    const map: Record<string, number> = {};

    this.coachsData.forEach((c: any) => {
      const sp = c.specialite ?? c.specialty ?? c.discipline ?? 'Autre';
      map[sp] = (map[sp] ?? 0) + 1;
    });

    console.log('Chart coachs — spécialités:', map);

    /* Fallback si aucune donnée */
    const labels = Object.keys(map).length ? Object.keys(map) : ['Aucun coach'];
    const data   = Object.values(map).length ? Object.values(map) : [0];
   const colors = [
    '#e8a0a0', '#f4a0a0', '#d4b0b0',
    '#c8c0c0', '#e0c8c8', '#dab8b8',
    '#ccc0c0', '#f0d0d0'
  ];
    const c = new Chart(this.refCoachs.nativeElement, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors.slice(0, labels.length),
          borderWidth: 0, hoverOffset: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { display: false } }
      }
    });
    this.charts.push(c);
  }

  /* ── 3. Réservations 7 derniers jours ────────── */
 private buildReservations(): void {
  const counts: Record<string, number> = {
    Confirmee: 0, Annulee: 0, Rejetee: 0, EnAttente: 0
  };

  this.reservationsData.forEach((r: any) => {
    const st = r.statut ?? '';
    if (counts[st] !== undefined) {
      counts[st]++;
    } else {
      counts['EnAttente']++;
    }
  });

  const c = new Chart(this.refReservations.nativeElement, {
    type: 'doughnut',
    data: {
      labels: ['Confirmées', 'Annulées', 'Rejetées', 'En attente'],
      datasets: [{
        data: [
          counts['Confirmee'],
          counts['Annulee'],
          counts['Rejetee'],
          counts['EnAttente']
        ],
        backgroundColor: ['#a8d8c0', '#f4c89a', '#e8a0a0', '#f4e0a0'],        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: { display: false } }
    }
  });
  this.charts.push(c);
}

  /* ── 4. Cours — taux occupation (statique) ───── */
  private buildCours(): void {
    const labels = ['CrossFit', 'Yoga', 'Pilates', 'Zumba', 'Boxe'];
    const data   = [87, 72, 65, 91, 58];

    const c = new Chart(this.refCours.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Taux (%)', data,
          backgroundColor: data.map(v =>
      v >= 85 ? '#e8a0a0' : v >= 70 ? '#f4d0a0' : '#d4c8c8'
    ),
          borderRadius: 4
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        indexAxis: 'y' as const,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            min: 0, max: 100,
            ticks: { color: this.tick, font: { size: 11 },
                     callback: (v: any) => v + '%' },
            grid: { color: this.grid }
          },
          y: {
            ticks: { color: this.tick, font: { size: 11 } },
            grid:  { display: false }
          }
        }
      }
    });
    this.charts.push(c);
  }

  /* ── 5. Statuts paiements (pie) ──────────────── */
 /* private buildStatuts(): void {
    const counts: Record<string, number> = {
      enAttente: 0, valide: 0, refuse: 0, rembourse: 0
    };

    this.paiementsData.forEach((p: any) => {
      const st = (p.statut ?? '').toLowerCase().replace(/\s/g, '');
      if      (st === 'enattente' || st === 'pending')       counts['enAttente']++;
      else if (st === 'valide'    || st === 'validé' || st === 'paid') counts['valide']++;
      else if (st === 'refuse'    || st === 'refusé')         counts['refuse']++;
      else if (st === 'rembourse' || st === 'remboursé')      counts['rembourse']++;
    });
    console.log('PREMIER PAIEMENT', JSON.stringify(this.paiementsData[0]));

    console.log('Chart statuts paiements:', counts);

    const c = new Chart(this.refStatuts.nativeElement, {
      type: 'pie',
      data: {
        labels: ['En attente', 'Validés', 'Refusés', 'Remboursés'],
        datasets: [{
          data: [
            counts['enAttente'],
            counts['valide'],
            counts['refuse'],
            counts['rembourse']
          ],
          backgroundColor: ['#fbbf24', '#10b981', '#e03030', '#8b5cf6'],
          borderWidth: 0, hoverOffset: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
    this.charts.push(c);
  }*/

  /* ── 6. Avis — distribution des notes ────────── */
  private buildAvis(): void {
    const notes = [0, 0, 0, 0, 0];

    this.avisData.forEach((a: any) => {
      const n = Math.round(Number(a.note ?? a.rating ?? a.score ?? 0));
      if (n >= 1 && n <= 5) notes[n - 1]++;
    });

    console.log('Chart avis — notes:', notes);
    console.log('PREMIER AVIS RAW', JSON.stringify(this.avisData[0]));

    const c = new Chart(this.refAvis.nativeElement, {
      type: 'bar',
      data: {
        labels: ['★ 1', '★ 2', '★ 3', '★ 4', '★ 5'],
        datasets: [{
          label: 'Avis', data: notes,
          backgroundColor: ['#d4c8c8', '#ddb8b8', '#e8a0a0', '#f4b8a8', '#f4a0a0'],          borderRadius: 4
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: this.xyScales()
      }
    });
    this.charts.push(c);
  }
}