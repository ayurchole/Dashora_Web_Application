import { randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export class DuplicateEmailError extends Error {
  constructor() {
    super('An account with this email already exists.')
    this.name = 'DuplicateEmailError'
  }
}

export function createUserStore(directory) {
  const filePath = join(directory, 'users.json')

  function readUsers() {
    try {
      return JSON.parse(readFileSync(filePath, 'utf8'))
    } catch (error) {
      if (error.code === 'ENOENT') return []
      throw error
    }
  }

  function writeUsers(users) {
    mkdirSync(directory, { recursive: true, mode: 0o700 })
    const temporaryPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
    writeFileSync(temporaryPath, JSON.stringify(users, null, 2), { mode: 0o600 })
    try {
      renameSync(temporaryPath, filePath)
    } catch (error) {
      unlinkSync(temporaryPath)
      throw error
    }
  }

  return {
    findByEmail(email) {
      return readUsers().find((user) => user.email === email) || null
    },
    findById(id) {
      return readUsers().find((user) => user.id === id) || null
    },
    create(user) {
      const users = readUsers()
      if (users.some((savedUser) => savedUser.email === user.email)) {
        throw new DuplicateEmailError()
      }
      const savedUser = { id: randomUUID(), ...user }
      writeUsers([...users, savedUser])
      return savedUser
    },
    updateById(id, changes) {
      const users = readUsers()
      const index = users.findIndex((user) => user.id === id)
      if (index === -1) return null
      const updatedUser = { ...users[index], ...changes, updatedAt: new Date().toISOString() }
      users[index] = updatedUser
      writeUsers(users)
      return updatedUser
    },
  }
}
