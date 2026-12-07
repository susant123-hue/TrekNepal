\# TrekNepal — Trek Guide and Travel Blog



TrekNepal is a Django-based web application for exploring trekking routes in Nepal, reading travel blogs, and sharing trekking reviews and comments.



\## Features



\- Browse trekking routes across Nepal

\- Search treks by name and region

\- Filter treks by difficulty

\- View trek details, altitude, duration and best season

\- Submit ratings and reviews

\- Browse published travel blog posts

\- Filter blog posts by category

\- Submit comments for admin approval

\- JWT authentication using Django REST Framework

\- Staff-only content management

\- Responsive Bootstrap 5 interface

\- Django administration panel



\## Technology Stack



\- Python

\- Django

\- Django REST Framework

\- SimpleJWT

\- SQLite for local development

\- PostgreSQL support for production

\- Bootstrap 5

\- JavaScript

\- WhiteNoise

\- Cloudinary integration



\## Project Structure



```text

treknepal/

├── config/

├── treks/

├── blog/

├── pages/

├── templates/

├── static/

├── media/

├── manage.py

├── requirements.txt

├── build.sh

├── .env.example

└── README.md

```



\## Installation



1\. Clone the repository:



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd treknepal

```



2\. Create and activate a virtual environment:



```bash

python -m venv .venv

```



Windows:



```powershell

.venv\\Scripts\\activate

```



3\. Install dependencies:



```bash

pip install -r requirements.txt

```



4\. Configure environment variables using `.env.example` as a reference. Create your own private `.env` file.



5\. Apply migrations:



```bash

python manage.py migrate

```



6\. Create an administrator:



```bash

python manage.py createsuperuser

```



7\. Run the application:



```bash

python manage.py runserver

```



Open http://127.0.0.1:8000/



\## API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/api/v1/auth/token/` | Obtain JWT tokens |

| POST | `/api/v1/auth/token/refresh/` | Refresh access token |

| GET | `/api/v1/treks/` | List and filter treks |

| GET | `/api/v1/treks/{slug}/` | Trek details |

| GET/POST | `/api/v1/treks/{slug}/reviews/` | View or submit reviews |

| GET | `/api/v1/posts/` | Published blog posts |

| GET | `/api/v1/posts/{slug}/` | Blog details |

| GET | `/api/v1/categories/` | Blog categories |

| GET/POST | `/api/v1/posts/{slug}/comments/` | View or submit comments |



\## Testing



Run the test suite:



```bash

python manage.py test

```



\## Administration



Open `/admin/` and sign in with a staff account to manage treks, blog posts, categories, reviews and comments.



\## Deployment



The project includes production configuration, WhiteNoise static-file support, PostgreSQL configuration and a `build.sh` build script. Set the required environment variables on your hosting provider before deployment.



\## Security



Never upload `.env`, database files, secret keys, passwords or private API credentials to GitHub.



\## Author



TrekNepal — Django Mini Project, 2026.



