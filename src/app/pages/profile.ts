import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EDUCATION, EXPERIENCES, PROFILE, SKILLS } from '../data/portfolio';
import { revealSections, useScrollMotion } from '../motion/scroll-motion';

@Component({
  imports: [RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfilePage {
  protected readonly profile = PROFILE;
  protected readonly skills = SKILLS;
  protected readonly experiences = EXPERIENCES;
  protected readonly education = EDUCATION;

  constructor() {
    useScrollMotion(revealSections);
  }
}
