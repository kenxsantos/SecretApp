
export default function Hero() {
  return (
    <div className="flex flex-col gap-16 items-center">
      <div className="flex gap-8 justify-center items-center">
        <p>Applicant Technical Worksheet </p>
      </div>
      <h1 className="sr-only">Section 2.1 Trainee Section</h1>
      <p className="text-3xl !leading-tight mx-auto max-w-xl text-center">
        Section 2.1 Trainee Section
      </p>
      <div className="w-full p-[1px] bg-gradient-to-r from-transparent via-foreground/10 to-transparent my-8" />
    </div>
  );
}
