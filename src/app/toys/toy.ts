import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToyService } from '../../services/toy.service';
import { Toy } from '../../models/toy.model';
import { UserService } from '../../services/user.service';
import { RouterModule } from '@angular/router';
import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-toy',
  imports: [CommonModule, RouterModule],
  templateUrl: './toy.html',
  styleUrl: './toy.css'
})
export class ToyComponent {
  protected toy = signal<Toy | null>(null)

  constructor(private route: ActivatedRoute, private router: Router) {
    this.loadToy()
  }

  protected async loadToy() {
    const permalink = this.route.snapshot.paramMap.get('path')!
    const response = await ToyService.getToyByPermalink(permalink)
    this.toy.set(response.data)
  }

  protected buyToy(toy: Toy) {
    UserService.addOrderFromToy(toy)
    this.router.navigateByUrl('/profile')
  }
}
