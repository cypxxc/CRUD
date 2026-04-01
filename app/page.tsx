'use client';

import { useState, useEffect } from 'react';
import { User } from '../models/User';
import UserForm from '../components/UserForm';
import UserList from '../components/UserList';
import SearchBar from '../components/SearchBar';

interface UserData {
  id?: number;
  name: string;
  email: string;
  age: number;
  createdAt?: string;
  updatedAt?: string;
}

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        const userObjects = data.users.map((userData: UserData) => User.fromJSON(userData));
        setUsers(userObjects);
      }
    } catch {
      console.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  
  const handleCreateUser = async (userData: { name: string; email: string; age: number }) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await fetchUsers();
        setShowForm(false);
      } else {
        const errorData = await response.json();
        alert('Error: ' + (errorData.errors?.join(', ') || 'Failed to create user'));
      }
    } catch {
      alert('Error: Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUser = async (userData: { name: string; email: string; age: number }) => {
    if (!editingUser) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/users/${editingUser.getId()}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        await fetchUsers();
        setEditingUser(null);
        setShowForm(false);
      } else {
        const errorData = await response.json();
        alert('Error: ' + (errorData.errors?.join(', ') || 'Failed to update user'));
      }
    } catch {
      alert('Error: Failed to update user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchUsers();
      } else {
        const errorData = await response.json();
        alert('Error: ' + (errorData.error || 'Failed to delete user'));
      }
    } catch {
      alert('Error: Failed to delete user');
    }
  };

  const handleSearch = async (query: string) => {
    if (query.trim() === '') {
      setFilteredUsers(users);
      return;
    }

    try {
      const response = await fetch(`/api/users?search=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        const userObjects = data.users.map((userData: UserData) => User.fromJSON(userData));
        setFilteredUsers(userObjects);
      }
    } catch {
      console.error('Failed to search users');
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  const handleSubmit = (userData: { name: string; email: string; age: number }) => {
    if (editingUser) {
      handleUpdateUser(userData);
    } else {
      handleCreateUser(userData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
          <p className="text-gray-600">CRUD</p>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Add New User
          </button>
        </div>

        {showForm && (
          <div className="mb-8">
            <UserForm
              user={editingUser ? {
                id: editingUser.getId(),
                name: editingUser.getName(),
                email: editingUser.getEmail(),
                age: editingUser.getAge()
              } : undefined}
              onSubmit={handleSubmit}
              onCancel={handleCancelForm}
              isLoading={isSubmitting}
            />
          </div>
        )}

        <UserList
          users={filteredUsers}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
