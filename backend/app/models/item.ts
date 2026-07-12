import { randomUUID } from 'node:crypto'
import { BaseModel, beforeCreate, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Item extends BaseModel {
  static table = 'item'
  static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare title: string

  @column()
  declare description: string | null

  @column()
  declare ownerId: string

  @column()
  declare createdAt: string | null

  @belongsTo(() => User, { foreignKey: 'ownerId' })
  declare owner: BelongsTo<typeof User>

  @beforeCreate()
  static assignDefaults(item: Item) {
    item.id ??= randomUUID()
    item.createdAt ??= new Date().toISOString()
  }

  /** Shape of the API's ItemPublic model. */
  toPublic() {
    return {
      title: this.title,
      description: this.description ?? null,
      id: this.id,
      owner_id: this.ownerId,
      created_at: this.createdAt ?? null,
    }
  }
}
