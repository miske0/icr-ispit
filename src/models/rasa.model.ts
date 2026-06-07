export interface Attachment {
  type:
    | 'movie_list'
    | 'single_movie'
    | 'genre_list'
    | 'actor_list'
    | 'director_list'
    | 'simple_list'
    | 'create_order'
    | 'toy_list'
  data: any
}

export interface RasaModel {
  text?: string
  attachment?: Attachment
  custom?: {
    attachment?: Attachment
    text?: string
  }
}
