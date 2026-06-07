import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ToyService } from '../../services/toy.service';
import { Toy } from '../../models/toy.model';
import { UserService } from '../../services/user.service';
import { RouterModule } from '@angular/router';
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  protected toys = signal<Toy[]>([])
  protected allToys: Toy[] = []   // cuvamo sve igracke
  protected search = ''

  constructor(private router: Router) {
    this.loadToys()
  }

  protected async loadToys() {
    const response = await ToyService.getToys()
    this.allToys = response.data
    this.toys.set(this.allToys)   // inicijalno prikazi sve
  }

  protected filterToys() {
    const term = this.search.toLowerCase()
    this.toys.set(
      this.allToys.filter(t => t.name.toLowerCase().includes(term))
    )
  }

  protected buyToy(toy: Toy) {
    UserService.addOrderFromToy(toy)
    this.router.navigateByUrl('/profile')
  }
}
