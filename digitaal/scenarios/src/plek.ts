/** Wat de pagina aan het bord in het kader vraagt: deze stand, en telkens een nieuw nummer als hij opnieuw moet. */
export interface Plek {
  nr: number;
  stap: number;
  /** Het bord na de stap, of ervoor. */
  na: boolean;
  beurt: number;
}
/** Wat het bord terugmeldt: het staat klaar, of iemand stopte de partij. */
export type Bericht = "klaar" | "stop";
