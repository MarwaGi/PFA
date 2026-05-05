import { Injectable } from '@angular/core';
import { ProfileService } from './profile.service';

@Injectable({ providedIn: 'root' })
export class LLMService {
  constructor(private profileService: ProfileService) {}

  buildPayload(message: string, history: Array<any> = []) {
    const profile = this.profileService.getProfileSync();
    const system_prompt = 'Assistant psychologique empathique et sécurisé. Respecte la confidentialité.';
    const trimmedHistory = history.slice(-10);
    return {
      system_prompt,
      profile,
      history: trimmedHistory,
      user_message: message
    };
  }
}
