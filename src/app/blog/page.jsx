import SectionBanner from "@/components/reusable/SectionBanner";
import NewsLetter from "@/components/home/NewsLetter";
import BlogPost from './../../components/blog/BlogPost';
const Blog = () => {

  return (
    <div className="">
      <SectionBanner title="Blog" />
      <div className="mt-[120px]">
        <BlogPost />
        <div className="mt-[160px]">
          <NewsLetter />
        </div>
      </div>
    </div>
  );
};

export default Blog;
