import { Injectable } from '@nestjs/common'

@Injectable()
export class RedisService {
  private store = new Map<string, string>()

  async setex(key: string, _seconds: number, value: string) {
    this.store.set(key, value)
  }

  async get(key: string) {
    return this.store.get(key) ?? null
  }
}
