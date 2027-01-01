import time
from django.contrib import messages
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db.models import Count
from django.shortcuts import render, redirect, get_object_or_404
from django.views.decorators.http import require_POST
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.models import User
from django.contrib import messages
from django.shortcuts import render, redirect
import os
import tempfile
from pathlib import Path

from .forms import ImageScanForm, ContactMessageForm
from .models import ImageScan
from .detector import detect_image

def home(request):
    return render(request, "pic/home.html")

def about(request):
    return render(request, "pic/about.html")

def contact(request):
    if request.method == "POST":
        form = ContactMessageForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Thanks — your message has been received.")
            return redirect("contact")
    else:
        form = ContactMessageForm()
    return render(request, "pic/contact.html", {"form": form})

def register(request):
    if request.user.is_authenticated:
        return redirect("dashboard")
    error = ""
    if request.method == "POST":
        name = request.POST.get("name", "").strip()
        email = request.POST.get("email", "").strip().lower()
        password = request.POST.get("password", "")
        confirm = request.POST.get("confirm_password", "")
        if not name or not email or not password:
            error = "Complete all required fields."
        elif password != confirm:
            error = "Passwords do not match."
        elif len(password) < 8:
            error = "Use a password with at least 8 characters."
        elif User.objects.filter(email__iexact=email).exists() or User.objects.filter(username__iexact=email).exists():
            error = "An account with this email already exists."
        else:
            user = User.objects.create_user(username=email, email=email, password=password,
                                            first_name=name[:150])
            auth_login(request, user)
            return redirect("dashboard")
    return render(request, "registration/register.html", {"error": error})

def login_view(request):
    if request.user.is_authenticated:
        return redirect("dashboard")
    error = ""
    if request.method == "POST":
        email = request.POST.get("email", "").strip().lower()
        password = request.POST.get("password", "")
        user = User.objects.filter(email__iexact=email).first()
        if user:
            authenticated = authenticate(request, username=user.username, password=password)
            if authenticated:
                auth_login(request, authenticated)
                return redirect(request.GET.get("next") or "dashboard")
        error = "Email or password is incorrect."
    return render(request, "registration/login.html", {"error": error})

@login_required
@require_POST
def logout_view(request):
    auth_logout(request)
    messages.success(request, "You have been signed out.")
    return redirect("home")

@login_required
def dashboard(request):
    scans = ImageScan.objects.filter(owner=request.user).order_by("-uploaded_at")
    context = {
        "total_scans": scans.count(),
        "ai_images": scans.filter(result="ai").count(),
        "real_images": scans.filter(result="real").count(),
        "inconclusive": scans.filter(result="unknown").count(),
        "scans": scans[:12],
    }
    return render(request, "pic/dashboard.html", context)

@login_required
def scan(request):
    if request.method == "POST":
        form = ImageScanForm(request.POST, request.FILES)

        if form.is_valid():
            scan_record = form.save(commit=False)
            scan_record.owner = request.user
            scan_record.original_name = request.FILES["image"].name[:255]
            scan_record.save()

            started = time.perf_counter()
            temp_path = None

            try:
                # Download the stored image into temporary Vercel storage
                suffix = Path(scan_record.image.name).suffix or ".jpg"

                with scan_record.image.open("rb") as stored_image:
                    with tempfile.NamedTemporaryFile(
                        suffix=suffix,
                        dir="/tmp",
                        delete=False
                    ) as temp_file:
                        for chunk in stored_image.chunks():
                            temp_file.write(chunk)

                        temp_path = temp_file.name

                # Run your existing AI detector
                prediction = detect_image(temp_path)

                scan_record.status = prediction["status"]
                scan_record.result = prediction["result"]
                scan_record.confidence = prediction["confidence"]
                scan_record.ai_probability = prediction["ai_probability"]
                scan_record.real_probability = prediction["real_probability"]
                scan_record.processing_ms = int(
                    (time.perf_counter() - started) * 1000
                )

            except Exception:
                scan_record.status = "failed"
                scan_record.error_message = (
                    "The model could not process this image. "
                    "Check the model installation and server logs."
                )

                import logging
                logging.getLogger(__name__).exception(
                    "AIMD inference failed for scan %s",
                    scan_record.pk
                )

                messages.error(request, scan_record.error_message)

            finally:
                if temp_path and os.path.exists(temp_path):
                    os.remove(temp_path)

            scan_record.save()

            return redirect("scan_result", scan_id=scan_record.pk)

    else:
        form = ImageScanForm()

    return render(request, "pic/scan.html", {"form": form})

@login_required
def scan_result(request, scan_id):
    scan_record = get_object_or_404(ImageScan, pk=scan_id, owner=request.user)
    return render(request, "pic/result.html", {"scan": scan_record})

@login_required
def history(request):
    scans = ImageScan.objects.filter(owner=request.user).order_by("-uploaded_at")
    return render(request, "pic/history.html", {"scans": scans})
