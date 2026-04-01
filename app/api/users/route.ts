import { NextRequest, NextResponse } from 'next/server';
import { SQLiteUserRepository } from '../../../database/SQLiteUserRepository';
import { UserService } from '../../../services/UserService';

const userRepository = new SQLiteUserRepository();
const userService = new UserService(userRepository);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    if (search) {
      const result = await userService.searchUsers(search);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 500 });
      }
      return NextResponse.json({ users: result.users?.map(user => user.toJSON()) });
    } else {
      const result = await userService.getAllUsers();
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 500 });
      }
      return NextResponse.json({ users: result.users?.map(user => user.toJSON()) });
    }
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await userService.createUser(body);

    if (!result.success) {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }

    return NextResponse.json({ user: result.user?.toJSON() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
