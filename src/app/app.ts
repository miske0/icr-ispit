import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UserService } from '../services/user.service';
import { Utils } from './utils';
import { MessageModel } from '../models/message.model';
import { RasaService } from '../services/rasa.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected year = new Date().getFullYear()
  protected waitingForResponse: boolean = false
  protected botThinkingPlaceholder: string = 'Thinking ...'
  protected isChatVisible: boolean = false
  protected userMessage: string = ''
  protected messages: MessageModel[] = []

  constructor(private router: Router, private utils: Utils) {
    this.messages.push({
      type: 'bot',
      text: 'How can I help you?'
    })
  }

  toggleChat() {
    this.isChatVisible = !this.isChatVisible
  }

  async sendUserMessage() {
    if (this.waitingForResponse) return

    const trimmedMessage = this.userMessage.trim()
    this.userMessage = ''

    this.messages.push({ type: 'user', text: trimmedMessage })
    this.messages.push({ type: 'bot', text: this.botThinkingPlaceholder })

    RasaService.sendMessage(trimmedMessage)
      .then(rsp => {
        if (rsp.data.length == 0) {
          this.messages.push({ type: 'bot', text: "Sorry, I didn't understand your question!" })
          return
        }

        for (let message of rsp.data) {
          const attachment = message.attachment ?? message.custom?.attachment;

          if (attachment != null) {
            // Movies ostao od pre za vezbu
            if (attachment.type == 'movie_list' && Array.isArray(attachment.data)) {
              let html = ''
              // for (let movie of attachment.data as MovieModel[]) {
              //   html += `<ul class='list-unstyled'>`
              //   html += `<li>Title: ${movie.title}</li>`
              //   html += `<li>Director: ${movie.director.name}</li>`
              //   html += `<li>Genres: ${movie.movieGenres.map(mg => mg.genre.name)}</li>`
              //   html += `<li>Actors: ${movie.movieActors.map(ma => ma.actor.name)}</li>`
              //   html += `</ul>`
              //   html += `<p>${movie.description}</p>`
              // }
              this.messages.push({ type: 'bot', text: html })
            }

            // Toys
            if (attachment.type == 'toy_list' && Array.isArray(attachment.data)) {
              // ako je samo jedna igračka i ima opis prikazi detalje
              if (attachment.data.length === 1 && attachment.data[0].description) {
                const toy = attachment.data[0]
                let html = `
                  <h5>${toy.name}</h5>
                  <p>${toy.description}</p>
                  <p><strong>${toy.price} RSD</strong></p>
                  ${toy.imageUrl ? `<img src="${toy.imageUrl}" alt="${toy.name}" style="max-width:200px"/>` : ''}
                `
                this.messages.push({ type: 'bot', text: html })
              } else {
                // Lista naziva
                let html = `<ul class='list-unstyled'>`
                for (let toy of attachment.data) {
                  html += `<li>${toy.name}</li>`
                }
                html += `</ul>`
                this.messages.push({ type: 'bot', text: html })
              }
            }

            // Simple object lists
            if (['genre_list','actor_list','director_list'].includes(attachment.type)) {
              let html = `<ul class='list-unstyled'>`
              for (let obj of attachment.data) {
                html += `<li>${obj.name}</li>` 
              }
              html += `</ul>`
              this.messages.push({ type: 'bot', text: html })
            }

            // Simple list
            if (attachment.type == 'simple_list') {
              let html = `<ul class='list-unstyled'>`
              for (let obj of attachment.data) {
                html += `<li>${obj}</li>` 
              }
              html += `</ul>`
              this.messages.push({ type: 'bot', text: html })
            }

            // Place order
            // Place order
            if (attachment.type == 'create_order') {
              const toyName = attachment.data[0].replace('Porudžbina: ', '')
              const priceStr = attachment.data[1].replace('Cena: ', '').replace(' RSD', '')
              const price = parseInt(priceStr)

              // Dodaj u korpu preko UserService
              UserService.addOrderFromToy({ name: toyName, price: price } as any)

              let html = `<p>Dodata igračka u korpu:</p><ul class='list-unstyled'>`
              for (let obj of attachment.data) {
                html += `<li>${obj}</li>` 
              }
              html += `</ul>`
              this.messages.push({ type: 'bot', text: html })
            }

          }

          if (message.text) {
            this.messages.push({ type: 'bot', text: message.text })
          }
        }

        this.removeBotPlaceholder()
      })
      .catch(() => {
        this.removeBotPlaceholder()
        this.messages.push({ type: 'error', text: 'Sorry, something went wrong! Try again later.' })
      })
  }

  // async createBotResponseAsMovieList(genre: number = 0) {
  //   const movies = await MovieService.getMovies('', genre)

  //   let html = `<ul class='list-unstyled'>`
  //   movies.data.map(m => `<li><a href="/movie/${m.shortUrl}">${m.title} (${m.director.name})</a></li>`)
  //     .forEach(m => html += m)
  //   html += `</ul>`

  //   this.messages.push({ type: 'bot', text: html })
  //   this.removeBotPlaceholder()
  // }

  removeBotPlaceholder() {
    this.messages = this.messages.filter(m => !(m.type === 'bot' && m.text === this.botThinkingPlaceholder))
  }

  getUserName() {
    const user = UserService.getActiveUser()
    return `${user.firstName} ${user.lastName}`
  }

  hasAuth() {
    return UserService.hasAuth()
  }

  doLogout() {
    this.utils.showDialog(
      "Are you sure you want to logout?", () => {
        UserService.logout()
        this.router.navigateByUrl('/login')
      },
      "Logout Now",
      "Don't Logout"
    )
  }
}
