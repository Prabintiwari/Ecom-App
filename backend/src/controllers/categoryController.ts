import { Request, Response, NextFunction } from "express";
import { generateSlug } from "../utils/generateSlug";
import { categorySchema } from "../utils/zod";
import prisma from "../utils/prisma";

const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = categorySchema.parse(req.body);
    const slug = validatedData.slug || generateSlug(validatedData.name);

    const existingCategory = await prisma.category.findUnique({
      where: { name: validatedData.name },
    });
    if (existingCategory) {
      return next({
        status: 400,
        success: false,
        message: "Category with this name already exist!!",
      });
    }

    // Create category
    const category = await prisma.category.create({
      data: {
        ...validatedData,
        slug: slug,
      },
    });
    next({
      status: 201,
      success: true,
      message: "Category created successfully",
      data: { category },
    });
  } catch (error) {
    console.error("Error creating category:", error);
    next({ status: 500, success: false, message: "Internal server error" });
  }
};

const getAllCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    next({
      status: 200,
      success: true,
      data: { categories, count: categories.length },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

const getCategoryById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        products: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            thumbnail: true,
          },
          where: {
            isActive: true,
          },
          take: 10,
        },
      },
    });

    if (!category) {
      return next({
        status: 404,
        success: false,
        message: "Category not found",
      });
    }

    return next({ status: 200, success: true, data: { category } });
  } catch (error) {
    console.error("Error fetching category:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Update Category
const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return next({
        status: 404,
        success: false,
        message: "Category not found",
      });
    }

    const validatedData = categorySchema.partial().parse(req.body);

    const isExistingCategory = await prisma.category.findFirst({
      where: { name: validatedData.name },
    });
    if (isExistingCategory) {
      return next({
        status: 400,
        success: false,
        message: "Category with this name already exist!!",
      });
    }

    let slug;
    if (validatedData.name && validatedData.name !== existingCategory.name) {
      slug = generateSlug(validatedData.name);
    }

    // Update category
    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        ...validatedData,
        slug,
      },
    });

    next({
      status: 200,
      success: true,
      message: "Category updated successfully",
      data: { updatedCategory },
    });
  } catch (error) {
    console.error("Error updating category:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

// Delete Category
const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return next({
        status: 404,
        success: false,
        message: "Category not found",
      });
    }

    if (category._count.products > 0) {
      return next({
        status: 400,
        success: false,
        message: `Cannot delete category with ${category._count.products} products. Remove products first.`,
      });
    }

    await prisma.category.update({
      where: { id },
      data: { isActive: false },
    });

    return next({
      status: 200,
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting category:", error);
    next({ status: 500, success: false, message: "Internal server error!" });
  }
};

export { createCategory, getAllCategories,getCategoryById, updateCategory, deleteCategory };
