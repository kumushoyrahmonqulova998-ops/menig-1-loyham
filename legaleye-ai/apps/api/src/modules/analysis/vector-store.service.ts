import { Injectable } from '@nestjs/common'

@Injectable()
export class VectorStoreService {
  async searchSimilar(_text: string, _limit: number): Promise<any[]> {
    return []
  }
}
