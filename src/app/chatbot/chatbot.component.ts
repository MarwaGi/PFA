import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';

interface Message {
  id: number;
  role: 'user' | 'bot';
  contenu: string;
  timestamp: string;
  etat?: { score_risque: string; etat_detecte: string } | null;
}

interface Session {
  id: number;
  date: string;
  resume: string;
  score: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('inputRef') inputRef!: ElementRef;

  messages: Message[] = [];
  inputText = '';
  isTyping = false;
  showSOS = false;
  currentScore = 'LOW';
  activeSessionId = 1;

  sessions: Session[] = [
    { id: 1, date: "Aujourd'hui", resume: 'Stress professionnel', score: 'LOW' },
    { id: 2, date: 'Hier',        resume: 'Anxiété légère',       score: 'MEDIUM' },
    { id: 3, date: '28 Avr',      resume: 'Fatigue émotionnelle', score: 'LOW' }
  ];

  orientation: any = null;

  private botResponses: Record<string, { reponse: string; score: string; etat: string; orientationType?: string }[]> = {
    stress: [
      { reponse: "Je comprends. Le stress professionnel peut être très pesant. Depuis combien de temps ressentez-vous cela ?", score: 'LOW', etat: 'stress' },
      { reponse: "Avez-vous des difficultés à dormir ou à vous concentrer à cause de ce stress ?", score: 'MEDIUM', etat: 'stress' },
      { reponse: "Je vous recommande de consulter un coach de vie spécialisé en gestion du stress.", score: 'MEDIUM', etat: 'stress', orientationType: 'coach' }
    ],
    anxiete: [
      { reponse: "L'anxiété peut être très difficile à vivre. Pouvez-vous me décrire ce que vous ressentez ?", score: 'MEDIUM', etat: 'anxiete' },
      { reponse: "Ces symptômes durent depuis combien de temps ?", score: 'MEDIUM', etat: 'anxiete' },
      { reponse: "Je vous recommande de consulter un psychologue spécialisé en anxiété.", score: 'HIGH', etat: 'anxiete', orientationType: 'psychologue' }
    ],
    default: [
      { reponse: "Je vous entends. Pouvez-vous m'en dire plus sur ce que vous ressentez ?", score: 'LOW', etat: 'neutre' },
      { reponse: "Comment cela affecte-t-il votre quotidien ?", score: 'LOW', etat: 'neutre' },
      { reponse: "Merci de partager cela avec moi. Y a-t-il autre chose qui vous préoccupe ?", score: 'LOW', etat: 'neutre' }
    ]
  };

  private responseIndex = 0;

  get scorePercent(): number {
    const map: Record<string, number> = { LOW: 20, MEDIUM: 55, HIGH: 80, CRITICAL: 100 };
    return map[this.currentScore] ?? 20;
  }

  get scoreDesc(): string {
    const map: Record<string, string> = {
      LOW: 'Situation stable',
      MEDIUM: 'Attention recommandée',
      HIGH: 'Suivi professionnel conseillé',
      CRITICAL: 'Intervention urgente'
    };
    return map[this.currentScore] ?? '';
  }

  ngOnInit(): void {
    this.messages = [
      {
        id: 1,
        role: 'bot',
        contenu: "Bonjour ! Je suis Ahna, votre assistant psychologique. Comment vous sentez-vous aujourd'hui ?",
        timestamp: new Date().toISOString(),
        etat: null
      }
    ];
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch {}
  }

  formatTime(ts: string): string {
    return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  onEnter(e: Event): void {
    const ke = e as KeyboardEvent;
    if (!ke.shiftKey) { ke.preventDefault(); this.sendMessage(); }
  }

  sendMessage(): void {
    const text = this.inputText.trim();
    if (!text || this.isTyping) return;

    this.messages.push({
      id: Date.now(),
      role: 'user',
      contenu: text,
      timestamp: new Date().toISOString(),
      etat: null
    });
    this.inputText = '';
    this.isTyping = true;

    setTimeout(() => {
      const response = this.getBotResponse(text);
      this.currentScore = response.score;
      this.messages.push({
        id: Date.now() + 1,
        role: 'bot',
        contenu: response.reponse,
        timestamp: new Date().toISOString(),
        etat: { score_risque: response.score, etat_detecte: response.etat }
      });
      if (response.orientationType) {
        this.setOrientation(response.orientationType);
      }
      this.isTyping = false;
    }, 1200 + Math.random() * 800);
  }

  private getBotResponse(text: string): { reponse: string; score: string; etat: string; orientationType?: string } {
    const lower = text.toLowerCase();
    let pool = this.botResponses['default'];
    if (lower.includes('stress') || lower.includes('travail') || lower.includes('pression')) {
      pool = this.botResponses['stress'];
    } else if (lower.includes('anxiété') || lower.includes('anxiete') || lower.includes('peur') || lower.includes('angoisse')) {
      pool = this.botResponses['anxiete'];
    }
    const resp = pool[this.responseIndex % pool.length];
    this.responseIndex++;
    return resp;
  }

  private setOrientation(type: string): void {
    const map: Record<string, any> = {
      psychologue: {
        label: 'Psychologue',
        route: '/psychologues',
        color: 'rgba(35,183,173,0.15)',
        icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
      },
      coach: {
        label: 'Coach de vie',
        route: '/coaches',
        color: 'rgba(245,158,11,0.15)',
        icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
      }
    };
    this.orientation = map[type] ?? null;
  }

  loadSession(s: Session): void {
    this.activeSessionId = s.id;
    this.currentScore = s.score;
  }

  newSession(): void {
    this.messages = [{
      id: 1,
      role: 'bot',
      contenu: "Nouvelle session démarrée. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date().toISOString(),
      etat: null
    }];
    this.currentScore = 'LOW';
    this.orientation = null;
    this.responseIndex = 0;
  }

  triggerSOS(): void {
    this.showSOS = true;
  }
}
