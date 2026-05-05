import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface ChatMsg {
  role: 'user' | 'spec';
  contenu: string;
  timestamp: string;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('msgContainer') msgContainer!: ElementRef;

  specialiste: any = null;
  messages: ChatMsg[] = [];
  inputText = '';
  isTyping = false;
  isVideoMode = false;
  micOn = true;
  camOn = true;
  callDuration = '00:00';

  private callTimer: any;
  private callSeconds = 0;

  private mockReplies = [
    'Bonjour, je vous lis. Comment puis-je vous aider aujourd\'hui ?',
    'Je comprends. Pouvez-vous m\'en dire plus ?',
    'C\'est tout à fait normal de ressentir cela. Prenons le temps d\'en parler.',
    'Merci de partager cela avec moi. Nous allons travailler ensemble sur ce point.',
    'Avez-vous essayé les techniques de respiration que nous avons vues ensemble ?'
  ];
  private replyIndex = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const params = this.route.snapshot.queryParams;
    this.isVideoMode = params['mode'] === 'video';

    // Charger le spécialiste mock
    const type = params['type'] || 'psychologue';
    const id = +params['specialiste'] || 1;
    const file = type === 'coach' ? '/assets/mock/coaches.json' : '/assets/mock/psychologues.json';

    this.http.get<any[]>(file).subscribe(data => {
      this.specialiste = data.find(s => s.id === id) || data[0];
      this.messages = [{
        role: 'spec',
        contenu: `Bonjour ! Je suis ${this.specialiste.nom}. Comment puis-je vous aider aujourd'hui ?`,
        timestamp: new Date().toISOString()
      }];
      if (this.isVideoMode) this.startCallTimer();
    });
  }

  ngAfterViewChecked(): void {
    try {
      const el = this.msgContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  }

  ngOnDestroy(): void {
    if (this.callTimer) clearInterval(this.callTimer);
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
    this.messages.push({ role: 'user', contenu: text, timestamp: new Date().toISOString() });
    this.inputText = '';
    this.isTyping = true;
    setTimeout(() => {
      this.messages.push({
        role: 'spec',
        contenu: this.mockReplies[this.replyIndex % this.mockReplies.length],
        timestamp: new Date().toISOString()
      });
      this.replyIndex++;
      this.isTyping = false;
    }, 1000 + Math.random() * 600);
  }

  startVideo(): void {
    this.isVideoMode = true;
    this.startCallTimer();
  }

  endCall(): void {
    this.isVideoMode = false;
    if (this.callTimer) clearInterval(this.callTimer);
    this.callSeconds = 0;
    this.callDuration = '00:00';
  }

  private startCallTimer(): void {
    this.callTimer = setInterval(() => {
      this.callSeconds++;
      const m = Math.floor(this.callSeconds / 60).toString().padStart(2, '0');
      const s = (this.callSeconds % 60).toString().padStart(2, '0');
      this.callDuration = `${m}:${s}`;
    }, 1000);
  }
}
