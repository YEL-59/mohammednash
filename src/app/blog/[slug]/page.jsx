import SectionBanner from "@/components/reusable/SectionBanner";
import blog1 from "/blog1.png";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import NewsLetter from "@/components/home/NewsLetter";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";

const BlogDetail = () => {
  const { slug } = useParams();
  const blogId = slug;
  const { t } = useTranslation();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comments, setComments] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      comment: "",
    },
  });

  const { user } = useAuth();
  const token = user?.token || null;

  useEffect(() => {
    if (!blogId) {
      setError("Blog ID is required");
      setLoading(false);
      return;
    }

    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/get/blog-details`,
          { blog_id: blogId }
        );
        if (res?.data?.status === true && res?.data?.data) {
          setBlog(res?.data?.data);
        } else {
          setError("Blog not found");
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
        setError(err.response?.data?.message || "Failed to load blog");
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      try {
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/blog/get-comment`,
          { blog_id: blogId },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (res.data.status && res.data.data) {
          setComments(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching comments:", err?.message);
        toast.error(err?.response?.data?.message || t("blog.failedToFetchComments"));
      }
    };

    fetchBlog();
    if (token) {
      fetchComments();
    }
  }, [blogId, token]);

  // ✅ Submit comment
  const onSubmit = async (data) => {
    if (!token) {
      toast.error(t("blog.loginRequiredToComment"));
      return;
    }

    const formattedData = {
      blog_id: blogId,
      name: data.name,
      email: data.email,
      comment: data.comment,
    };

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/blog/comment-store`,
        formattedData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.status) {
        toast.success(t("blog.commentSent"));
        reset();

        // Re-fetch comments
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/blog/get-comment`,
          { blog_id: blogId },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (res.data.status && res.data.data) {
          setComments(res.data.data);
        }
      } else {
        throw new Error(response.data.message || "Submission failed");
      }
    } catch (error) {
      toast.error(error.message || "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div>
        <SectionBanner title={t("nav.blog")} />
        <div className="container py-20 text-center">{t("blog.loadingBlog")}</div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div>
        <SectionBanner title={t("nav.blog")} />
        <div className="container py-20 text-center text-red-500">
          {error || t("blog.blogNotFound")}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionBanner title={t("nav.blog")} />
      <div className="mt-8 md:mt-[120px] max-w-[983px] w-full px-4 mx-auto">
        <img
          src={blog?.image || blog1.src}
          alt={blog?.title || "Blog image"}
          className="w-full h-auto max-h-[741px] object-cover object-center rounded-lg"
        />
      </div>

      <div className="my-12 md:my-[84px]">
        <div className="container px-4">
          {/* Blog Header */}
          <div className="mb-8">
            <p className="text-lg md:text-[28px] font-lato text-[#484848] mb-2">
              {formatDate(blog?.created_at)}
            </p>
            <h1 className="text-2xl md:text-[44px] font-prata text-heading mb-6">
              {blog?.title}
            </h1>
            <div
              className="text-base md:text-[24px] font-lato text-[#484848] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: blog?.description }}
            />
          </div>

          {/* Comments Section */}
          <div className="mt-12 md:mt-[90px] grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-[78px]">
            {/* Dynamic Comments */}
            <div>
              {token ? (
                comments.length > 0 ? (
                  comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="flex items-start gap-4 md:gap-6 mb-6"
                    >
                      <div className="w-[40px] h-[40px] md:w-[50px] md:h-[50px] rounded-full bg-[#8a6e6e] flex items-center justify-center text-white text-base md:text-[20px] font-bold">
                        {comment.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-lato text-lg md:text-[28px] text-heading">
                          {comment.name}
                        </h4>
                        <p className="text-sm md:text-[18px] text-[#484848] font-lato">
                          {formatDate(comment.created_at)}
                        </p>
                        <p className="text-sm md:text-[18px] text-[#484848] font-lato">
                          {comment.comment}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">{t("blog.noCommentsYet")}</p>
                )
              ) : (
                <p className="text-gray-500 italic">{t("blog.loginToViewComments")}</p>
              )}
            </div>

            {/* Reply Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 md:space-y-6 bg-[#FAF6ED] p-4 md:p-6 rounded-lg"
            >
              <h3 className="text-xl md:text-[28px] font-prata text-heading mb-2">
                {t("blog.leaveReply")}
              </h3>
              <p className="text-sm md:text-[16px] text-[#484848] font-lato mb-4">
                {t("blog.emailNotPublished")}
              </p>

              {/* Name */}
              <div>
                <Input
                  placeholder={t("blog.fullName")}
                  {...register("name", { required: true })}
                  className="w-full h-12 text-base bg-white"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{t("blog.nameRequired")}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <Input
                  placeholder={t("common.email")}
                  type="email"
                  {...register("email", { required: true })}
                  className="w-full h-12 text-base bg-white"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{t("blog.emailRequired")}</p>
                )}
              </div>

              {/* Comment */}
              <div>
                <Textarea
                  placeholder={t("common.comment")}
                  {...register("comment", { required: true })}
                  className="w-full h-32 text-base resize-none bg-white"
                />
                {errors.comment && (
                  <p className="text-red-500 text-sm">{t("blog.commentRequired")}</p>
                )}
              </div>

              <Button
                type="submit"
                className="bg-heading text-white w-full h-[40px]"
                disabled={isSubmitting}
              >
                {isSubmitting ? t("blog.sending") : t("blog.sendComment")}
              </Button>
            </form>
          </div>
        </div>
      </div>
      <NewsLetter />
    </div>
  );
};

export default BlogDetail;