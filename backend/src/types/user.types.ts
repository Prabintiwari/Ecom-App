enum UserRole {
  ADMIN = "ADMIN",
  CUSTOMER= "CUSTOMER",
  VENDOR = "VENDOR",
}

interface IUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  image?: string
  isActive: boolean;
  joinedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface RegisterDTO {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: UserRole;
  address?: string;
}
export { UserRole, IUser, RegisterDTO };
