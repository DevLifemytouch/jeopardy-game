interface Player {
  id: string;
  name: string;
  score: number;
}

interface Question {
  id: string;
  category: string;
  points: number;
  board: 1 | 2;
  prompt: string;
  answer: string;
}

interface QuestionCatalog {
  categoriesByBoard: Record<1 | 2, readonly string[]>;
  questions: Question[];
}

interface BoardSetOption {
  id: string;
  name: string;
  categoriesByBoard: Record<1 | 2, readonly string[]>;
}

class JeopardyGame {

  readonly categoriesByBoard: Record<1 | 2, readonly string[]>;
  readonly questions: Question[];
  readonly boardSetOptions: BoardSetOption[];
  selectedBoardSetId = 'quizmix-1';

  constructor(catalog: QuestionCatalog) {
    this.categoriesByBoard = catalog.categoriesByBoard;
    this.questions = catalog.questions;
    this.boardSetOptions = [{ id: this.selectedBoardSetId, name: 'Quizmix 1', categoriesByBoard: this.categoriesByBoard }];
  }

  get categories(): readonly string[] {
    return this.categoriesByBoard[this.currentBoard];
  }

  readonly values = [100, 200, 300, 500];

  players: Player[] = [
    { id: 'player-1', name: 'Team 1', score: 0 },
    { id: 'player-2', name: 'Team 2', score: 0 },
  ];

  activePlayerId = 'player-1';
  currentBoard: 1 | 2 = 1;
  currentQuestion: Question | null = null;
  readonly completedQuestionIds = new Set<string>();
  readonly buzzedPlayerIds = new Set<string>();
  buzzerIsOpen = false;
  canAnswer = true;
  publicAnswerVisible = false;

  get activePlayer(): Player | undefined {
    return this.players.find((player) => player.id === this.activePlayerId);
  }

  get availableBuzzerPlayers(): Player[] {
    return this.players.filter((player) => !this.buzzedPlayerIds.has(player.id));
  }

  get currentValues(): number[] {
    return this.currentBoard === 2 ? this.values.map((value) => value * 2) : this.values;
  }

  selectQuestion(questionId: string): boolean {
    const question = this.questions.find((item) => item.id === questionId && item.board === this.currentBoard);
    if (!question || this.completedQuestionIds.has(questionId) || this.currentQuestion) return false;

    this.currentQuestion = question;
    this.buzzedPlayerIds.clear();
    this.buzzerIsOpen = false;
    this.canAnswer = true;
    this.publicAnswerVisible = false;
    return true;
  }

  selectBoard(board: number): boolean {
    if ((board !== 1 && board !== 2) || this.currentQuestion || board === this.currentBoard) return false;
    this.currentBoard = board;
    return true;
  }

  selectBoardSet(boardSetId: string): boolean {
    if (!this.boardSetOptions.some((option) => option.id === boardSetId)) return false;
    if (boardSetId === this.selectedBoardSetId) return true;
    if (this.currentQuestion) return false;
    this.selectedBoardSetId = boardSetId;
    return true;
  }

  addPlayer(name: string, playerId?: string): boolean {
    const cleanName = name.trim();
    if (!cleanName || (playerId && this.players.some((player) => player.id === playerId))) return false;
    const id = playerId ?? `player-${Date.now()}-${this.players.length}`;
    this.players.push({ id, name: cleanName, score: 0 });
    if (!this.activePlayerId) this.activePlayerId = id;
    return true;
  }

  selectActivePlayer(playerId: string): boolean {
    if (this.currentQuestion || !this.players.some((player) => player.id === playerId)) return false;
    this.activePlayerId = playerId;
    return true;
  }

  openBuzzer(): boolean {
    if (!this.currentQuestion || this.canAnswer || this.availableBuzzerPlayers.length === 0) return false;
    this.buzzerIsOpen = true;
    return true;
  }

  markCorrect(): number | null {
    if (!this.currentQuestion || !this.canAnswer || !this.publicAnswerVisible || !this.activePlayer) return null;
    const points = this.currentQuestion.points;
    this.activePlayer.score += points;
    this.completeCurrentQuestion();
    return points;
  }

  markIncorrect(): number | null {
    if (!this.currentQuestion || !this.canAnswer || !this.activePlayer) return null;
    const penalty = Math.ceil(this.currentQuestion.points / 2);
    this.activePlayer.score -= penalty;
    this.buzzedPlayerIds.add(this.activePlayerId);
    this.canAnswer = false;
    this.buzzerIsOpen = this.availableBuzzerPlayers.length > 0;
    return penalty;
  }

  buzzIn(playerId: string): boolean {
    if (!this.currentQuestion || !this.buzzerIsOpen || this.buzzedPlayerIds.has(playerId)) return false;
    if (!this.players.some((player) => player.id === playerId)) return false;
    this.activePlayerId = playerId;
    this.buzzedPlayerIds.add(playerId);
    this.buzzerIsOpen = false;
    this.canAnswer = true;
    return true;
  }

  revealAnswer(): boolean {
    if (!this.currentQuestion) return false;
    this.publicAnswerVisible = true;
    return true;
  }

  finishWithoutScore(): boolean {
    if (!this.currentQuestion) return false;
    this.completeCurrentQuestion();
    return true;
  }

  cancelQuestion(): boolean {
    if (!this.currentQuestion) return false;
    this.currentQuestion = null;
    this.buzzedPlayerIds.clear();
    this.buzzerIsOpen = false;
    this.canAnswer = true;
    this.publicAnswerVisible = false;
    return true;
  }

  private completeCurrentQuestion(): void {
    if (this.currentQuestion) this.completedQuestionIds.add(this.currentQuestion.id);
    this.advanceActivePlayer();
    this.currentQuestion = null;
    this.buzzedPlayerIds.clear();
    this.buzzerIsOpen = false;
    this.canAnswer = true;
    this.publicAnswerVisible = false;
  }

  private advanceActivePlayer(): void {
    if (this.players.length === 0) {
      this.activePlayerId = '';
      return;
    }
    const currentIndex = this.players.findIndex((player) => player.id === this.activePlayerId);
    this.activePlayerId = this.players[(currentIndex + 1 + this.players.length) % this.players.length].id;
  }
}