const Title = ({ title, subtitle }) => {
    return (
        <div className="flex gap-2">
            {/* Black Title */}
            {title && (
                <h2 className="text-[32px] lg:text-[38px] font-prata font-normal tracking-[-2%] text-accent bg-[#cfa54b] px-2.5">
                    {title}
                </h2>
            )}

            {/* White Title with Yellow Background */}
            {subtitle && (
                <div className="inline-flex">
                    <span className="text-[32px] lg:text-[38px] font-prata font-normal text-heading tracking-[-2%]">
                        {subtitle}
                    </span>
                </div>
            )}
        </div>
    );
};

export default Title;