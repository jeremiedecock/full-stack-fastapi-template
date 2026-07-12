import { randomUUID } from 'node:crypto'
import { BaseModel, beforeCreate, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Item from '#models/item'

/*
| Same table as the previous FastAPI backend (see its app/models.py): singular
| name, TEXT UUID primary key, created_at stored as an ISO-8601 UTC string so
| that lexicographic ordering is chronological.
*/
export default class User extends BaseModel {
  static table = 'user'
  static selfAssignPrimaryKey = true

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare email: string

  // SQLite has no boolean type and better-sqlite3 only binds numbers/strings,
  // so booleans are stored as 0/1 explicitly.
  @column({ consume: (value) => Boolean(value), prepare: (value) => (value ? 1 : 0) })
  declare isActive: boolean

  @column({ consume: (value) => Boolean(value), prepare: (value) => (value ? 1 : 0) })
  declare isSuperuser: boolean

  @column()
  declare fullName: string | null

  @column()
  declare hashedPassword: string

  @column()
  declare createdAt: string | null

  @hasMany(() => Item, { foreignKey: 'ownerId' })
  declare items: HasMany<typeof Item>

  @beforeCreate()
  static assignDefaults(user: User) {
    user.id ??= randomUUID()
    user.createdAt ??= new Date().toISOString()
  }

  /** Shape of the API's UserPublic model. */
  toPublic() {
    return {
      email: this.email,
      is_active: this.isActive,
      is_superuser: this.isSuperuser,
      full_name: this.fullName ?? null,
      id: this.id,
      created_at: this.createdAt ?? null,
    }
  }
}
