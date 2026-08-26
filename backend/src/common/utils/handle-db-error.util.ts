import { ConflictException, InternalServerErrorException } from '@nestjs/common';

// Used inside every Model layer's try/catch. Converts raw driver errors
// (which would otherwise bubble up as an ugly, unhandled 500) into a
// clear, predictable exception. `context` is a short phrase describing
// what was being attempted, e.g. "creating customer".
export function handleDbError(error: any, context: string): never {
  // MySQL duplicate key violation (e.g. a UNIQUE constraint we didn't
  // already check for in the library layer, or a race condition between
  // the check and the insert)
  if (error?.code === 'ER_DUP_ENTRY') {
    throw new ConflictException(`Duplicate value while ${context}`);
  }

  // MySQL foreign key violation ON DELETE - this row is still referenced
  // by another table (e.g. a customer who has existing invoices).
  // This is the fix for the crash you're describing right now.
  if (error?.code === 'ER_ROW_IS_REFERENCED_2') {
    throw new ConflictException(
      `Cannot delete - this record is still linked to other data (invoices, payments, etc.). ` +
        `Remove or reassign those first.`,
    );
  }

  // Connection lost / DB unreachable
  if (error?.code === 'ECONNREFUSED' || error?.code === 'PROTOCOL_CONNECTION_LOST') {
    throw new InternalServerErrorException('Database connection error - please try again');
  }

  // Fallback - log the real error server-side, return a clean message to the client
  console.error(`[DB ERROR] ${context}:`, error);
  throw new InternalServerErrorException(`Something went wrong while ${context}`);
}
