export class AnalysisCompletedEvent {
  constructor(
    public readonly contractId: string,
    public readonly userId: string,
    public readonly analysis: any,
  ) {}
}
