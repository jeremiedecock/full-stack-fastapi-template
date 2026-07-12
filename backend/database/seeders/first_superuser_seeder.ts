import { BaseSeeder } from '@adonisjs/lucid/seeders'
import hash from '@adonisjs/core/services/hash'
import env from '#start/env'
import User from '#models/user'

/*
| Equivalent of the FastAPI backend's app/initial_data.py: create the first
| superuser from FIRST_SUPERUSER / FIRST_SUPERUSER_PASSWORD (repo-root .env)
| if it does not exist yet. Idempotent, safe to re-run.
*/
export default class extends BaseSeeder {
  async run() {
    const email = env.get('FIRST_SUPERUSER')
    const existing = await User.findBy('email', email)
    if (existing) {
      return
    }
    await User.create({
      email,
      hashedPassword: await hash.make(env.get('FIRST_SUPERUSER_PASSWORD')),
      isActive: true,
      isSuperuser: true,
      fullName: null,
    })
    console.log(`First superuser created: ${email}`)
  }
}
