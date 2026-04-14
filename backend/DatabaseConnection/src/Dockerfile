FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["GreenSpaceApi.csproj", "./"]
RUN dotnet restore "GreenSpaceApi.csproj"
COPY . .
RUN dotnet publish "GreenSpaceApi.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "GreenSpaceApi.dll"]
